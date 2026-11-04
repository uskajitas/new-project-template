// Theme tokens: the defaults every look starts from.
// Tweak palette here — every styled-component reads from this.
export const theme = {
  colors: {
    bg: '#0b0d12',
    surface: '#13161d',
    border: '#252a35',
    text: '#eef0f6',
    textDim: '#9aa3b8',
    primary: '#7c5cff',
    primaryHover: '#a08cff',
    danger: '#ff5c7c',
    success: '#5cffb0',
    warn: '#ffc85c',
    info: '#38bdf8',
    pink: '#f472b6',
  },
  glass: {
    bg: 'linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.05) 60%, rgba(255,255,255,0.02)), linear-gradient(160deg, rgba(14,16,28,0.30), rgba(14,16,28,0.22))',
    bgStrong: 'linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0.07))',
    border: 'rgba(255,255,255,0.26)',
    blur: 'blur(26px) saturate(170%)',
    highlight: 'inset 0 1px 0 rgba(255,255,255,0.28), inset 1px 0 0 rgba(255,255,255,0.10)',
  },
  // Backgrounds. Pattern: an ambient backdrop (darkened, softened, low
  // contrast so content wins) and a sharper hero band on the top bar with a
  // horizontal scrim for legibility. Photos: Unsplash (NASA earth at night;
  // Taylor Vick server room), served from Unsplash's CDN.
  images: {
    backdrop:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2400&q=80',
    band: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=2400&q=80',
  },
  radius: '12px',
  shadow: '0 10px 40px rgba(0, 0, 0, 0.45)',
  font: '-apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif',
};

export type Theme = typeof theme;
