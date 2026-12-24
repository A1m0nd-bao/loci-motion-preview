import SwiftUI

// MARK: - Motion Tokens (mapped from loci-motion-preview)

enum MotionTokens {
    /// M-03: Gesture hover/press spring feedback
    static let pressSpring: Animation = .spring(duration: 0.30, bounce: 0.30)

    /// M-02: Staggered card entrance curve
    static let staggerEase: Animation = .timingCurve(0.22, 1.0, 0.36, 1.0, duration: 0.55)
    static let staggerDelay: Double = 0.10

    /// W3-03: Mobile composer expand / collapse curves
    static let composerExpand: Animation = .timingCurve(0.22, 0.90, 0.28, 1.0, duration: 0.30)
    static let composerCollapse: Animation = .timingCurve(0.22, 0.90, 0.28, 1.0, duration: 0.24)

    /// W2-01: Plus / disabled / ready send button morph
    static let sendMorph: Animation = .timingCurve(0.22, 1.0, 0.36, 1.0, duration: 0.36)
    static let sendInk: Animation = .timingCurve(0.40, 0.0, 0.20, 1.0, duration: 0.252)

    /// W1-16: Voice wave settle/wake transition
    static let voiceSettle: Animation = .timingCurve(0.22, 1.0, 0.36, 1.0, duration: 0.26)

    /// W1-04: Tool button highlight
    static let toolFlash: Animation = .timingCurve(0.22, 1.0, 0.36, 1.0, duration: 0.18)

    /// W3-01: Bubble entrance shift
    static let bubbleEnter: Animation = .timingCurve(0.40, 0.0, 0.20, 1.0, duration: 0.576)

    // Motion Colors
    /// W2-02: Heart fill & radial sparks color
    static let likeRed = Color(hex: 0xEB5A4E)

    /// W2-01: Ready send button gradient
    static let sendReadyGradient = LinearGradient(
        colors: [Color(hex: 0xCF78F4), Color(hex: 0xEC5844)],
        startPoint: .topLeading,
        endPoint: .bottomTrailing
    )

    /// W1-02: Image sip loading liquid color
    static let sipLiquid = Color(hex: 0xD2D0D0)
}

// MARK: - M-03: Tactile Press Bounce ButtonStyle

struct PressBounceButtonStyle: ButtonStyle {
    var pressedScale: CGFloat = 0.92
    var pressedRotation: Double = 0

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? pressedScale : 1.0)
            .rotationEffect(.degrees(configuration.isPressed ? pressedRotation : 0))
            .animation(MotionTokens.pressSpring, value: configuration.isPressed)
    }
}

// MARK: - M-02: Stagger Entrance Modifier

struct StaggerEntranceModifier: ViewModifier {
    let index: Int
    var distance: CGFloat = 24
    @State private var appeared: Bool = false

    func body(content: Content) -> some View {
        content
            .opacity(appeared ? 1.0 : 0.0)
            .offset(y: appeared ? 0 : distance)
            .scaleEffect(appeared ? 1.0 : 0.92)
            .onAppear {
                guard !appeared else { return }
                withAnimation(MotionTokens.staggerEase.delay(Double(index) * MotionTokens.staggerDelay)) {
                    appeared = true
                }
            }
    }
}

extension View {
    func staggerEntrance(index: Int, distance: CGFloat = 24) -> some View {
        modifier(StaggerEntranceModifier(index: index, distance: distance))
    }
}

// MARK: - W2-02: Heart Like Button (#EB5A4E squash-hop + 6 radial sparks)

struct LikeHeartButton: View {
    @Binding var isLiked: Bool
    var size: CGFloat = 18
    var inactiveColor: Color = DesignTokens.textPrimary
    var label: String? = nil
    var onToggle: (() -> Void)? = nil

    @State private var hopPhase: Int = 0
    @State private var sparkProgress: CGFloat = 0
    @State private var showSparks: Bool = false

    private var heartScale: CGFloat {
        switch hopPhase {
        case 1: return 0.78
        case 2: return 1.24
        case 3: return 0.96
        default: return 1.0
        }
    }

    private var heartOffsetY: CGFloat {
        switch hopPhase {
        case 1: return 2.0
        case 2: return -4.0
        case 3: return 1.0
        default: return 0.0
        }
    }

    private var heartRotation: Double {
        switch hopPhase {
        case 2: return -8.0
        case 3: return 5.0
        default: return 0.0
        }
    }

    var body: some View {
        Button {
            let willLike = !isLiked
            withAnimation(.timingCurve(0.22, 1.0, 0.36, 1.0, duration: willLike ? 0.23 : 0.18).delay(willLike ? 0.055 : 0)) {
                isLiked = willLike
            }
            if willLike {
                triggerLikeAnimation()
            }
            onToggle?()
        } label: {
            HStack(spacing: 5) {
                ZStack {
                    if showSparks {
                        ForEach(0..<6, id: \.self) { idx in
                            let angle = (Double(idx) * 60.0 - 90.0) * .pi / 180.0
                            let dist = (size * 0.85) * sparkProgress
                            Circle()
                                .fill(MotionTokens.likeRed)
                                .frame(width: 3.0, height: 3.0)
                                .offset(
                                    x: CGFloat(cos(angle)) * dist,
                                    y: CGFloat(sin(angle)) * dist
                                )
                                .opacity(Double(max(0, 1.0 - abs(sparkProgress - 0.35) * 1.45)))
                        }
                    }

                    Image(systemName: isLiked ? "heart.fill" : "heart")
                        .font(.system(size: size, weight: .regular))
                        .foregroundColor(isLiked ? MotionTokens.likeRed : inactiveColor)
                        .scaleEffect(heartScale)
                        .offset(y: heartOffsetY)
                        .rotationEffect(.degrees(heartRotation))
                }
                .frame(width: size + 6, height: size + 6)

                if let label {
                    Text(label)
                        .font(.system(size: 12, weight: .medium))
                        .foregroundColor(DesignTokens.textPrimary)
                        .contentTransition(.numericText())
                }
            }
        }
        .buttonStyle(.plain)
    }

    private func triggerLikeAnimation() {
        withAnimation(.easeOut(duration: 0.08)) { hopPhase = 1 }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.08) {
            withAnimation(.timingCurve(0.16, 0.8, 0.26, 1.0, duration: 0.16)) { hopPhase = 2 }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.24) {
            withAnimation(.easeInOut(duration: 0.14)) { hopPhase = 3 }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.38) {
            withAnimation(.easeOut(duration: 0.16)) { hopPhase = 0 }
        }

        // 6 radial sparks (W2-02: delay 0.14s, duration 0.29s)
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.14) {
            sparkProgress = 0.0
            showSparks = true
            withAnimation(.easeOut(duration: 0.29)) {
                sparkProgress = 1.0
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.31) {
                showSparks = false
            }
        }
    }
}

// MARK: - W2-07: Paper Plane Launch Button (0.76s flight curve)

struct PaperPlaneButton: View {
    var countText: String? = nil
    var action: () -> Void

    @State private var offset: CGSize = .zero
    @State private var planeScale: CGFloat = 1.0
    @State private var planeOpacity: Double = 1.0
    @State private var isFlying: Bool = false

    var body: some View {
        Button {
            guard !isFlying else { return }
            action()
            launchPlane()
        } label: {
            HStack(spacing: 5) {
                Image(systemName: "paperplane")
                    .font(.system(size: 17, weight: .regular))
                    .foregroundColor(DesignTokens.textPrimary)
                    .scaleEffect(planeScale)
                    .offset(offset)
                    .opacity(planeOpacity)
                    .frame(width: 22, height: 22)

                if let countText {
                    Text(countText)
                        .font(.system(size: 12, weight: .medium))
                        .foregroundColor(DesignTokens.textPrimary)
                }
            }
        }
        .buttonStyle(.plain)
    }

    private func launchPlane() {
        isFlying = true
        // 0% -> 15%: pull-back (-1.1, +1.1, scale 0.94)
        withAnimation(.timingCurve(0.4, 0, 0.6, 1, duration: 0.114)) {
            offset = CGSize(width: -1.6, height: 1.6)
            planeScale = 0.94
        }
        // 15% -> 40%: diagonal launch top-right & fade out
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.114) {
            withAnimation(.timingCurve(0.55, 0, 0.85, 0.45, duration: 0.19)) {
                offset = CGSize(width: 18, height: -18)
                planeScale = 0.86
                planeOpacity = 0.0
            }
        }
        // 41%: jump to bottom-left return position
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.312) {
            offset = CGSize(width: -9, height: 9)
            planeScale = 0.87
            // 41% -> 88%: smooth spring-like settle back to center
            withAnimation(.timingCurve(0.16, 1, 0.3, 1, duration: 0.357)) {
                offset = .zero
                planeScale = 1.0
                planeOpacity = 1.0
            }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.76) {
            isFlying = false
        }
    }
}

// MARK: - W2-06: Gift Pop Button (idle shimmer + tilt-pop burst)

struct GiftPopButton: View {
    var action: () -> Void
    @State private var popScale: CGFloat = 1.0
    @State private var popRotation: Double = 0
    @State private var shimmerPhase: Bool = false

    var body: some View {
        Button {
            action()
            withAnimation(.spring(duration: 0.14, bounce: 0.2)) {
                popScale = 0.86
                popRotation = -9
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.10) {
                withAnimation(.spring(duration: 0.38, bounce: 0.55)) {
                    popScale = 1.0
                    popRotation = 0
                }
            }
        } label: {
            ZStack {
                Image("icon_gift")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 28, height: 25)
                    .scaleEffect(popScale)
                    .rotationEffect(.degrees(popRotation))

                // Subtle idle top-left twinkle dot matching W2-06
                Circle()
                    .fill(Color(hex: 0xFFF3BF))
                    .frame(width: 3, height: 3)
                    .blur(radius: 0.4)
                    .opacity(shimmerPhase ? 0.95 : 0.18)
                    .scaleEffect(shimmerPhase ? 1.25 : 0.55)
                    .offset(x: -10, y: -9)
            }
        }
        .buttonStyle(.plain)
        .onAppear {
            withAnimation(.easeInOut(duration: 1.5).repeatForever(autoreverses: true)) {
                shimmerPhase = true
            }
        }
    }
}

// MARK: - W1-16: Organic 5-Bar Voice Playback Wave (4.8s speech cadence)

struct OrganicVoiceWaveView: View {
    var isAnimating: Bool
    private let restHeights: [CGFloat] = [3.0, 5.0, 9.5, 7.0, 4.5]

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30.0, paused: !isAnimating)) { context in
            let t = isAnimating ? context.date.timeIntervalSinceReferenceDate : 0
            HStack(spacing: 2.8) {
                ForEach(0..<5, id: \.self) { idx in
                    let h = barHeight(for: idx, time: t)
                    Capsule()
                        .fill(Color.white)
                        .frame(width: 1.7, height: h)
                        .animation(MotionTokens.voiceSettle, value: isAnimating)
                }
            }
        }
    }

    private func barHeight(for index: Int, time: TimeInterval) -> CGFloat {
        guard isAnimating else { return restHeights[index] }
        // Organic 4.8s speech cadence with syllables, accents, and brief breaths
        let phase = (time.truncatingRemainder(dividingBy: 4.8)) / 4.8
        let breathGate = phase > 0.88 ? 0.35 : (phase > 0.42 && phase < 0.48 ? 0.45 : 1.0)
        let f1 = sin((time * 8.2) + Double(index) * 1.15)
        let f2 = sin((time * 4.7) + Double(index) * 2.30)
        let combined = (f1 * 0.6 + f2 * 0.4) * 0.5 + 0.5
        let base = 3.2 + CGFloat(combined * breathGate) * 10.0
        let centerWeight: CGFloat = index == 2 ? 1.12 : (index == 0 || index == 4 ? 0.78 : 0.96)
        return max(2.6, min(14.5, base * centerWeight))
    }
}

// MARK: - W2-05: 44-Bar Voice Input Recording Waveform

struct VoiceInputWaveformView: View {
    var isRecording: Bool = true
    private let barCount = 44

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30.0, paused: !isRecording)) { context in
            let t = isRecording ? context.date.timeIntervalSinceReferenceDate : 0
            HStack(spacing: 3.1) {
                ForEach(0..<barCount, id: \.self) { i in
                    Capsule()
                        .fill(Color.white.opacity(isRecording ? 0.92 : 0.35))
                        .frame(width: 1.5, height: heightForBar(i, time: t))
                }
            }
            .frame(maxWidth: .infinity, maxHeight: 25)
        }
    }

    private func heightForBar(_ index: Int, time: TimeInterval) -> CGFloat {
        guard isRecording else { return 2.5 }
        let seed = Double((index * 37 + 11) % 29) / 29.0
        let envelope = sin(Double(index) / Double(barCount - 1) * .pi)
        let waveA = sin(time * (6.2 + seed * 3.5) + Double(index) * 0.48)
        let waveB = cos(time * 3.1 + seed * 6.2)
        let energy = max(0, (waveA * 0.62 + waveB * 0.38) * 0.5 + 0.5)
        return max(2.2, min(24.0, CGFloat(2.5 + energy * (0.35 + envelope * 0.65) * 21.0)))
    }
}

// MARK: - W3-12 / M-07: Three-Dot Horizontal Orbit Loader (1.8s cycle)

struct DotsOrbitLoader: View {
    var dotSize: CGFloat = 10
    private let colors: [Color] = [
        .white,
        Color(hex: 0xD8D8D8),
        Color(hex: 0x787878),
    ]

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 60.0)) { context in
            let period = 1.8
            let radius = dotSize * 1.45
            let baseP = (context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: period)) / period
            ZStack {
                ForEach(0..<3, id: \.self) { i in
                    let p = (baseP + Double(i) / 3.0).truncatingRemainder(dividingBy: 1.0)
                    let state = orbitState(progress: p, radius: radius)
                    Circle()
                        .fill(colors[i])
                        .frame(width: dotSize, height: dotSize)
                        .scaleEffect(state.scale)
                        .offset(x: state.x)
                }
            }
            .frame(width: radius * 2 + dotSize + 4, height: dotSize + 4)
        }
    }

    private func orbitState(progress p: Double, radius r: CGFloat) -> (x: CGFloat, scale: CGFloat) {
        // Keyframes matching M-07 / W3-12: [0, 0.067, 0.333, 0.4, 0.667, 0.733, 1]
        if p < 0.067 {
            return (-r, 1.0)
        } else if p < 0.333 {
            let t = easeInOutCubic((p - 0.067) / (0.333 - 0.067))
            return (-r + CGFloat(t) * (2 * r), 1.0)
        } else if p < 0.4 {
            return (r, 1.0)
        } else if p < 0.667 {
            let t = easeInOutCubic((p - 0.4) / (0.667 - 0.4))
            return (r - CGFloat(t) * r, 1.0 - CGFloat(t) * 0.34)
        } else if p < 0.733 {
            return (0, 0.66)
        } else {
            let t = easeInOutCubic((p - 0.733) / (1.0 - 0.733))
            return (-CGFloat(t) * r, 0.66 + CGFloat(t) * 0.34)
        }
    }

    private func easeInOutCubic(_ t: Double) -> Double {
        t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2
    }
}

// MARK: - W1-02: Image Sip Loading Card (125x125 rx=16, waving liquid + gleam)

struct ImageSipLoadingView: View {
    @State private var phaseWave: CGFloat = 0
    @State private var gleamOffset: CGFloat = -1.1
    @State private var drainAmount: CGFloat = 0.25

    var body: some View {
        ZStack {
            // Drifting dark warm radial glow (8s ambient drift)
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(
                    RadialGradient(
                        colors: [
                            Color(hex: 0x5A362C),
                            Color(hex: 0x261816),
                            Color(hex: 0x0E0B0C),
                        ],
                        center: UnitPoint(x: 0.38 + Double(phaseWave) * 0.04, y: 0.35),
                        startRadius: 4,
                        endRadius: 96
                    )
                )

            // Cup + straw + waving liquid (#D2D0D0)
            VStack(spacing: 8) {
                ZStack {
                    // Straw
                    RoundedRectangle(cornerRadius: 1.5)
                        .fill(MotionTokens.sipLiquid.opacity(0.9))
                        .frame(width: 3, height: 28)
                        .rotationEffect(.degrees(16))
                        .offset(x: 6, y: -15)

                    // Cup silhouette clipped liquid
                    SipCupShape()
                        .stroke(MotionTokens.sipLiquid.opacity(0.85), lineWidth: 2.0)
                        .frame(width: 34, height: 38)

                    SipWaveShape(phase: phaseWave * .pi * 2, fillLevel: 0.72 - drainAmount * 0.38)
                        .fill(MotionTokens.sipLiquid.opacity(0.75))
                        .frame(width: 30, height: 34)
                        .clipShape(SipCupShape())
                }
                .offset(y: 4)

                Text("Brewing scene...")
                    .font(.system(size: 10.5, weight: .medium))
                    .foregroundColor(MotionTokens.sipLiquid.opacity(0.82))
            }

            // Diagonal sheen sweep (5.76s loop)
            LinearGradient(
                colors: [.clear, Color.white.opacity(0.14), .clear],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .frame(width: 56)
            .rotationEffect(.degrees(22))
            .offset(x: gleamOffset * 130)
            .blendMode(.screen)
        }
        .frame(width: 125, height: 125)
        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .strokeBorder(Color.white.opacity(0.14), lineWidth: 0.7)
        )
        .onAppear {
            withAnimation(.linear(duration: 3.2).repeatForever(autoreverses: false)) {
                phaseWave = 1.0
            }
            withAnimation(.easeInOut(duration: 2.9).repeatForever(autoreverses: true)) {
                drainAmount = 1.0
            }
            withAnimation(.easeInOut(duration: 2.88).repeatForever(autoreverses: false).delay(0.3)) {
                gleamOffset = 1.2
            }
        }
    }
}

private struct SipCupShape: Shape {
    func path(in rect: CGRect) -> Path {
        var p = Path()
        let topInset: CGFloat = 0
        let botInset: CGFloat = rect.width * 0.16
        p.move(to: CGPoint(x: rect.minX + topInset, y: rect.minY))
        p.addLine(to: CGPoint(x: rect.maxX - topInset, y: rect.minY))
        p.addLine(to: CGPoint(x: rect.maxX - botInset, y: rect.maxY - 4))
        p.addQuadCurve(
            to: CGPoint(x: rect.maxX - botInset - 4, y: rect.maxY),
            control: CGPoint(x: rect.maxX - botInset, y: rect.maxY)
        )
        p.addLine(to: CGPoint(x: rect.minX + botInset + 4, y: rect.maxY))
        p.addQuadCurve(
            to: CGPoint(x: rect.minX + botInset, y: rect.maxY - 4),
            control: CGPoint(x: rect.minX + botInset, y: rect.maxY)
        )
        p.closeSubpath()
        return p
    }
}

private struct SipWaveShape: Shape {
    var phase: CGFloat
    var fillLevel: CGFloat

    var animatableData: AnimatablePair<CGFloat, CGFloat> {
        get { AnimatablePair(phase, fillLevel) }
        set {
            phase = newValue.first
            fillLevel = newValue.second
        }
    }

    func path(in rect: CGRect) -> Path {
        var p = Path()
        let baseY = rect.maxY - rect.height * fillLevel
        let amp: CGFloat = 2.6
        p.move(to: CGPoint(x: rect.minX, y: rect.maxY))
        p.addLine(to: CGPoint(x: rect.minX, y: baseY))
        let steps = 20
        for s in 0...steps {
            let x = rect.minX + (CGFloat(s) / CGFloat(steps)) * rect.width
            let rel = CGFloat(s) / CGFloat(steps)
            let y = baseY + sin(rel * .pi * 2.0 + phase) * amp
            p.addLine(to: CGPoint(x: x, y: y))
        }
        p.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
        p.closeSubpath()
        return p
    }
}
