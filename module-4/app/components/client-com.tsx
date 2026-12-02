"use client"
import React, { useState } from 'react'

const ClientComp = () => {
    const [userName,setUserName] = useState("Piku Sarkar")
  return (
    <div>
      <h1>Client Component</h1>
      <h2>{userName}</h2>
      <button  onClick={()=>setUserName("Hrithik Roashan")}>Change Full Name</button>
    </div>
  )
}

export default ClientComp
