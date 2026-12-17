"use client"
import { useEffect, useRef, useState } from "react"
import axios from "axios"
import { useParams, useRouter } from "next/navigation"
import drawinit, { Shape } from "@/draw"

function decodeSlug(raw: string | string[] | undefined): string | undefined {
    const value = Array.isArray(raw) ? raw[0] : raw
    if (!value) return undefined
    try {
        return decodeURIComponent(value)
    } catch {
        return value
    }
}

function parseShape(raw: unknown): Shape | null {
    let data = raw
    if (typeof data === "string") {
        try {
            data = JSON.parse(data)
        } catch {
            return null
        }
    }
    if (
        data &&
        typeof data === "object" &&
        "shape" in data &&
        data.shape &&
        typeof data.shape === "object"
    ) {
        const s = data.shape as Record<string, unknown>
        if (
            typeof s.x === "number" &&
            typeof s.y === "number" &&
            typeof s.w === "number" &&
            typeof s.h === "number"
        ) {
            return { x: s.x, y: s.y, w: s.w, h: s.h }
        }
    }
    return null
}

export default function Rooms() {
    const params = useParams<{ slug?: string | string[] }>()
    const router = useRouter()
    const slug = decodeSlug(params?.slug)

    const [isConnected, setIsConnected] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const wsRef = useRef<WebSocket | null>(null)
    const roomIdRef = useRef<string | null>(null)
    const shapesRef = useRef<Shape[]>([])

    useEffect(() => {
        if (!slug) return

        let cancelled = false
        const token = localStorage.getItem("token")

        if (!token) {
            router.replace("/signin")
            return
        }

        const authToken = token
        shapesRef.current = []

        const draw = drawinit(canvasRef.current, shapesRef.current, (shape) => {
            const ws = wsRef.current
            if (!ws || ws.readyState !== WebSocket.OPEN || !roomIdRef.current) return

            ws.send(
                JSON.stringify({
                    type: "CHAT",
                    sendingRID: roomIdRef.current,
                    slug,
                    message: { shape },
                })
            )
        })

        function cleanupSocket() {
            const ws = wsRef.current
            wsRef.current = null
            if (!ws) return

            ws.onmessage = null
            ws.onclose = null
            ws.onerror = null

            if (ws.readyState === WebSocket.CONNECTING) {
                ws.onopen = () => ws.close()
            } else {
                ws.onopen = null
                if (ws.readyState === WebSocket.OPEN) ws.close()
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
                    if (parsed.type !== "CHAT") return

                    const shape = parseShape(parsed.message)
                    if (shape) {
                        shapesRef.current.push(shape)
                        draw?.redraw()
                    }
                } catch {
                    // Ignore non-JSON messages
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
            roomIdRef.current = null

            try {
                const roomRes = await axios.get<{ room?: { roomId: string } }>(
                    `http://localhost:3001/room/${encodeURIComponent(roomSlug)}`,
                    { headers: { Authorization: `Bearer ${authToken}` } }
                )
                const resolvedRoomId = roomRes.data?.room?.roomId
                if (!resolvedRoomId) {
                    if (!cancelled) setError("Room not found.")
                    return
                }
                if (cancelled) return

                roomIdRef.current = resolvedRoomId
                connectWs(resolvedRoomId, roomSlug)

                const chatsRes = await axios.get<{ messages?: { message: unknown }[] }>(
                    `http://localhost:3001/chat/chats/${encodeURIComponent(resolvedRoomId)}`,
                    { headers: { Authorization: `Bearer ${authToken}` } }
                )
                if (cancelled) return

                for (const item of chatsRes.data?.messages ?? []) {
                    const shape = parseShape(item.message)
                    if (shape) shapesRef.current.push(shape)
                }
                draw?.redraw()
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
            draw?.cleanup()
            cleanupSocket()
        }
    }, [slug, router])

    return (
        <div style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden" }}>
            <canvas
                ref={canvasRef}
                style={{ display: "block", background: "#000000", cursor: "crosshair" }}
            />

            <div
                style={{
                    position: "fixed",
                    top: 12,
                    left: 12,
                    color: "#F8FAFC",
                    background: "rgba(15, 23, 42, 0.8)",
                    padding: "6px 10px",
                    borderRadius: 8,
                    fontSize: 13,
                    pointerEvents: "none",
                }}
            >
                <div>Status: {isConnected ? "Connected" : "Disconnected"}</div>
                {error && <div role="alert" style={{ color: "#FCA5A5" }}>{error}</div>}
             </div>
        </div>
    )
}
