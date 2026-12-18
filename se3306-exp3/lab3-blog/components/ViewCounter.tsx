"use client";
import { useEffect } from "react";
import { addViewAction } from "@/app/actions";

type Props = { slug:string };
export default function ViewCounter({slug}:Props){
  useEffect(()=>{
    addViewAction(slug);
  },[slug])
  return null;
}
