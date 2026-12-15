export type Shape = {
    x: number
    y: number
    w: number
    h: number
}

export default function drawinit(
    canvas: HTMLCanvasElement | null,
    shapes: Shape[] = [],
    onShapeCreated?: (shape: Shape) => void
) {
    if (canvas == null) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    let clicked = false
    let startX = 0
    let startY = 0

    function drawAll() {
        if (!canvas || !ctx) return
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.lineWidth = 2
        ctx.strokeStyle = "white"
        for (const s of shapes) {
            ctx.strokeRect(s.x, s.y, s.w, s.h)
        }
    }

    drawAll()

    const onMouseDown = (e: MouseEvent) => {
        clicked = true
        startX = e.offsetX
        startY = e.offsetY
    }

    const onMouseMove = (e: MouseEvent) => {
        if (!clicked) return
        drawAll()
        ctx.strokeRect(startX, startY, e.offsetX - startX, e.offsetY - startY)
    }

    const onMouseUp = (e: MouseEvent) => {
        if (!clicked) return
        clicked = false
        const shape = { x: startX, y: startY, w: e.offsetX - startX, h: e.offsetY - startY }
        if (shape.w === 0 && shape.h === 0) return
        shapes.push(shape)
        drawAll()
        onShapeCreated?.(shape)
    }

    canvas.addEventListener("mousedown", onMouseDown)
    canvas.addEventListener("mousemove", onMouseMove)
    canvas.addEventListener("mouseup", onMouseUp)

    return {
        redraw: drawAll,
        cleanup: () => {
            canvas.removeEventListener("mousedown", onMouseDown)
            canvas.removeEventListener("mousemove", onMouseMove)
            canvas.removeEventListener("mouseup", onMouseUp)
        },
    }
}