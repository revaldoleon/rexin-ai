import { NextRequest, NextResponse } from 'next/server';
import { transcribe } from 'ai';
import { provider } from '@/lib/provider';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audio = formData.get('audio');

    if (!audio || !(audio instanceof Blob)) {
      return NextResponse.json(
        { error: 'No audio file found in form data.' },
        { status: 400 }
      );
    }

    const model = formData.get('model')?.toString() || 'openai/gpt-4o-mini-transcribe';

    const result = await transcribe({
      model: provider.transcriptionModel(model),
      audio: await audio.arrayBuffer(),
    });

    return NextResponse.json({ text: result.text });
  } catch (error) {
    console.error('Error processing transcription request:', error);

    const errorMessage =
      error instanceof Error ? error.message : 'Internal server error';

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
