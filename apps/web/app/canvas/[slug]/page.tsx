"use client"

import { useState,useEffect,useRef } from "react"
import drawinit from "@/draw"

export default function draw(){
    const canvasRef = useRef<HTMLCanvasElement>(null) 
    useEffect(()=>{
         const canvas = canvasRef.current
         drawinit(canvas);
    },[])
   
    return (

        <div>
            <canvas ref={canvasRef} style={{
                display:"block", background: "#000000"
            }} ></canvas>
        </div>
    )
}