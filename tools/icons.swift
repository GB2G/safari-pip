import AppKit
let out = CommandLine.arguments[1]
func png(_ size: Int, _ name: String, toolbar: Bool) {
  let s = CGFloat(size)
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  if toolbar {
    // Monochrome glyph; Safari tints it.
    NSColor.black.set()
    let lw = s * 0.09
    let outer = NSBezierPath(roundedRect: NSRect(x: s*0.08+lw/2, y: s*0.18+lw/2, width: s*0.84-lw, height: s*0.64-lw), xRadius: s*0.1, yRadius: s*0.1)
    outer.lineWidth = lw; outer.stroke()
    NSBezierPath(roundedRect: NSRect(x: s*0.48, y: s*0.30, width: s*0.32, height: s*0.24), xRadius: s*0.05, yRadius: s*0.05).fill()
  } else {
    let bg = NSBezierPath(roundedRect: NSRect(x: s*0.04, y: s*0.04, width: s*0.92, height: s*0.92), xRadius: s*0.22, yRadius: s*0.22)
    NSGradient(starting: NSColor(red: 0.20, green: 0.55, blue: 1, alpha: 1), ending: NSColor(red: 0.04, green: 0.30, blue: 0.85, alpha: 1))!.draw(in: bg, angle: -90)
    NSColor.white.set()
    let lw = s * 0.055
    let outer = NSBezierPath(roundedRect: NSRect(x: s*0.2, y: s*0.28, width: s*0.6, height: s*0.44), xRadius: s*0.06, yRadius: s*0.06)
    outer.lineWidth = lw; outer.stroke()
    NSBezierPath(roundedRect: NSRect(x: s*0.46, y: s*0.35, width: s*0.27, height: s*0.19), xRadius: s*0.03, yRadius: s*0.03).fill()
  }
  NSGraphicsContext.restoreGraphicsState()
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "\(out)/\(name).png"))
}
for n in [48, 96, 128, 256, 512] { png(n, "icon-\(n)", toolbar: false) }
for n in [16, 32] { png(n, "toolbar-\(n)", toolbar: true) }
