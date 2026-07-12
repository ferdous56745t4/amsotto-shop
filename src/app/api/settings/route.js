import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Setting from '@/models/Setting';

export async function GET(request) {
  await dbConnect();
  
  // We can pass ?key=fb_pixel_id to get a specific setting
  const { searchParams } = new URL(request.url);
  const key = searchParams.get('key');
  
  try {
    if (key) {
      const setting = await Setting.findOne({ key });
      return NextResponse.json({ success: true, data: setting });
    }
    const settings = await Setting.find({});
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
}

export async function PUT(request) {
  await dbConnect();
  try {
    const body = await request.json();
    const { key, value } = body;
    
    // Upsert the setting
    const setting = await Setting.findOneAndUpdate(
      { key },
      { key, value },
      { new: true, upsert: true }
    );
    
    return NextResponse.json({ success: true, data: setting });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
}
