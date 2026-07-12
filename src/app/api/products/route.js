import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET() {
  await dbConnect();
  try {
    let products = await Product.find({});
    
    // Auto-seed default products if the database is empty
    if (products.length === 0) {
      await Product.insertMany([
        { name: 'সাতক্ষীরার প্রিমিয়াম আমসত্ত্ব', weight: '৫০০ গ্রাম', price: 650 },
        { name: 'সাতক্ষীরার প্রিমিয়াম আমসত্ত্ব', weight: '১ কেজি', price: 1250 }
      ]);
      products = await Product.find({});
    }
    
    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
}

export async function POST(request) {
  await dbConnect();
  try {
    const body = await request.json();
    const product = await Product.create(body);
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
}

export async function PUT(request) {
  await dbConnect();
  try {
    const body = await request.json();
    const { id, ...updateData } = body;
    const product = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
}
