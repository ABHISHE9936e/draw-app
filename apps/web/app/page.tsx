import axios from "axios"
import Router from "next/link"
import Link from "next/link"


import { redirect } from "next/navigation";

export default function Home() {
  redirect("/signin");
}
