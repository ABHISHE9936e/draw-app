"use client"
import { useEffect, useRef, useState } from "react"
import axios from "axios"
import { useParams, useRouter } from "next/navigation"

interface ChatMessage {
    id?: string | number
    message: string
}

interface RoomResponse {
    room?: {
        roomId: string
        slug: string
    }
}

interface ChatsResponse {
    messages?: ChatMessage[]
}

function decodeSlug(raw: string | string[] | undefined): string | undefined {
    const value = Array.isArray(raw) ? raw[0] : raw
    if (!value) return undefined
    try {
        return decodeURIComponent(value)
    } catch {
        return value
    }
}

function parseStoredMessage(raw: unknown): string {
    if (typeof raw !== "string") return String(raw ?? "")
    try {
        const parsed = JSON.parse(raw)
        return typeof parsed === "string" ? parsed : raw
    } catch {
        return raw
    }
}

export default function Rooms() {
    const params = useParams<{ slug?: string | string[] }>()
    const router = useRouter()
    const slug = decodeSlug(params?.slug)

    const [history, setHistory] = useState<ChatMessage[]>([])
    const [liveMessages, setLiveMessages] = useState<ChatMessage[]>([])
    const [draft, setDraft] = useState("")
    const [isConnected, setIsConnected] = useState(false)
    const [roomId, setRoomId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    const wsRef = useRef<WebSocket | null>(null)

    useEffect(() => {
        if (!slug) return

        let cancelled = false
        const token = localStorage.getItem("token")

        if (!token) {
            router.replace("/signin")
            return
        }

        const authToken = token

        function cleanupSocket() {
            const ws = wsRef.current
            wsRef.current = null
            if (!ws) return

            ws.onmessage = null
            ws.onclose = null
            ws.onerror = null

            if (ws.readyState === WebSocket.CONNECTING) {
                // Closing during CONNECTING triggers a browser WebSocket error; wait for open first.
                ws.onopen = () => {
                    ws.close()
                }
            } else {
                ws.onopen = null
                if (ws.readyState === WebSocket.OPEN) {
                    ws.close()
                }
            }
        }

        function connectWs(resolvedRoomId: string, roomSlug: string) {
            if (cancelled) return

            const ws = new WebSocket(`ws://localhost:8080?token=${encodeURIComponent(authToken)}`)
            wsRef.current = ws

            ws.onopen = () => {
                if (cancelled) {
                    ws.close()
                    return
                }
                setError(null)
                setIsConnected(true)
                ws.send(
                    JSON.stringify({
                        type: "JOIN_ROOM",
                        sendingRoomId: resolvedRoomId,
                        slug: roomSlug,
                    })
                )
            }

            ws.onmessage = (event) => {
                if (cancelled) return
                try {
                    const parsed = JSON.parse(event.data)
                    if (parsed.type === "CHAT") {
                        setLiveMessages((prev) => [
                            ...prev,
                            { message: parseStoredMessage(parsed.message) },
                        ])
                    }
                } catch {
                    setLiveMessages((prev) => [...prev, { message: String(event.data) }])
                }
            }

            ws.onclose = (event) => {
                if (cancelled) return
                setIsConnected(false)
                if (event.code === 1008) {
                    localStorage.removeItem("token")
                    router.replace("/signin")
                }
            }

            ws.onerror = () => {
                if (cancelled) return
                setError("WebSocket connection failed. Ensure the WebSocket server is running.")
            }
        }

        async function initRoom(roomSlug: string) {
            setError(null)
            setLiveMessages([])
            setHistory([])
            setRoomId(null)

            try {
                const roomRes = await axios.get<RoomResponse>(
                    `http://localhost:3001/room/${encodeURIComponent(roomSlug)}`,
                    {
                        headers: { Authorization: `Bearer ${authToken}` },
                    }
                )
                const resolvedRoomId = roomRes.data?.room?.roomId
                if (!resolvedRoomId) {
                    if (!cancelled) setError("Room not found.")
                    return
                }
                if (cancelled) return

                setRoomId(resolvedRoomId)
                connectWs(resolvedRoomId, roomSlug)

                const chatsRes = await axios.get<ChatsResponse>(
                    `http://localhost:3001/chat/chats/${encodeURIComponent(resolvedRoomId)}`,
                    {
                        headers: { Authorization: `Bearer ${authToken}` },
                    }
                )
                if (cancelled) return

                const messages = Array.isArray(chatsRes.data?.messages)
                    ? chatsRes.data.messages.map((item) => ({
                          id: item.id,
                          message: parseStoredMessage(item.message),
                      }))
                    : []
                setHistory(messages)
            } catch (err) {
                if (cancelled) return
                if (axios.isAxiosError(err)) {
                    const status = err.response?.status
                    if (status === 401 || status === 403) {
                        localStorage.removeItem("token")
                        router.replace("/signin")
                        return
                    }
                    if (status === 404) {
                        setError("Room not found.")
                        return
                    }
                }
                setError("Failed to load room.")
            }
        }

        void initRoom(slug)

        return () => {
            cancelled = true
            setIsConnected(false)
            cleanupSocket()
        }
    }, [slug, router])

    function sendMessage() {
        const trimmed = draft.trim()
        const ws = wsRef.current
        if (!trimmed || !slug || !roomId || !ws || ws.readyState !== WebSocket.OPEN) return

        ws.send(
            JSON.stringify({
                type: "CHAT",
                sendingRID: roomId,
                slug,
                message: trimmed,
            })
        )
        setLiveMessages((prev) => [...prev, { message: trimmed }])
        setDraft("")
    }

    return (
        <div>
            <div>Status: {isConnected ? "Connected" : "Disconnected"}</div>
            {error && <div role="alert">{error}</div>}

            <div>
                {history.map((chat, idx) => (
                    <div key={chat.id ?? `hist-${idx}`}>{chat.message}</div>
                ))}
                {liveMessages.map((chat, idx) => (
                    <div key={`live-${idx}`}>{chat.message}</div>
                ))}
            </div>

            <input
                placeholder="send msg"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessage()
                }}
            />
            <button type="button" onClick={sendMessage} disabled={!isConnected || !roomId}>
                Send
            </button>
        </div>
    )
}