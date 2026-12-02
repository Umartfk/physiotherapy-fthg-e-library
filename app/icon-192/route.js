import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export async function GET() {
  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        background: '#0f766e', color: '#ffffff',
        fontSize: 70, fontWeight: 700,
      }}>
        FTH
      </div>
    ),
    { width: 192, height: 192 }
  )
}
