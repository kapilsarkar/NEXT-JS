"use client";
import {useParams} from 'next/navigation';

const ShopPage = ()=>{
    const params = useParams();
    console.log(params)
    return (
         <div>
            <h2>SHOP PAGE</h2>
         </div>
    )
}

export default ShopPage;