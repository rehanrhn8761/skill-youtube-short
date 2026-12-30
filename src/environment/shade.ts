export interface RGB {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RGB {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new RangeError("color must be a six-digit hex value");
  }
  return {
    r: Number.parseInt(hex.slice(1, 3), 16),
    g: Number.parseInt(hex.slice(3, 5), 16),
    b: Number.parseInt(hex.slice(5, 7), 16),
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const channel = (value: number) =>
    Math.round(Math.max(0, Math.min(255, value)))
      .toString(16)
      .padStart(2, "0");
  return "#" + channel(r) + channel(g) + channel(b);
}

export function mixColor(a: string, b: string, amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError("mix amount must be finite");
  }
  const t = Math.max(0, Math.min(1, amount));
  const left = hexToRgb(a);
  const right = hexToRgb(b);
  return rgbToHex({
    r: left.r + (right.r - left.r) * t,
    g: left.g + (right.g - left.g) * t,
    b: left.b + (right.b - left.b) * t,
  });
}

export function desaturate(hex: string, amount: number): string {
  if (!Number.isFinite(amount) || amount < 0 || amount > 1) {
    throw new RangeError("desaturation must be between 0 and 1");
  }
  const { r, g, b } = hexToRgb(hex);
  const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return rgbToHex({
    r: r + (gray - r) * amount,
    g: g + (gray - g) * amount,
    b: b + (gray - b) * amount,
  });
}

export function skyGradientColor(
  horizon: string,
  top: string,
  elevationDeg: number,
): string {
  if (!Number.isFinite(elevationDeg) || elevationDeg < 0 || elevationDeg > 90) {
    throw new RangeError("sun elevation must be between 0 and 90 degrees");
  }
  const amount = Math.pow(Math.sin((elevationDeg * Math.PI) / 180), 0.55);
  return mixColor(horizon, top, amount);
}
