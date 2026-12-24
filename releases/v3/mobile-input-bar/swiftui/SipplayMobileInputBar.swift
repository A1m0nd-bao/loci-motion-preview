import SwiftUI

// Native SwiftUI port of W3-03 sipplay-mobile-input-bar (including W2-01, W2-04, W2-05, W3-13 bulb)
// Exact geometry, curves, colors, and gesture thresholds preserved from sipplay-mobile-input-bar.html.

enum MobileInputMode: Equatable {
    case input
    case idle
    case record
}

private enum PlusSendState: Equatable {
    case add
    case disabled
    case ready
}

struct SipplayMobileInputBar: View {
    @Binding var text: String
    @Binding var selectedPersona: String
    @Binding var selectedModel: String
    @FocusState.Binding var isComposerFocused: Bool

    var personas: [String]
    var models: [String]
    var onSendText: () -> Void
    var onSendVoice: () -> Void
    var onCancelVoice: () -> Void
    var onToggleBulb: (Bool) -> Void
    var onTapPlus: () -> Void

    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var mode: MobileInputMode = .input
    @State private var recordReturnMode: MobileInputMode = .idle
    @State private var isBulbOn: Bool = false
    @State private var boltZapTrigger: Int = 0
    @State private var isCancelArmed: Bool = false

    // Hold vs tap gesture state (matching TOKENS: holdDelayMs = 160, cancelThresholdPx = 56)
    @State private var holdTimer: Timer?
    @State private var isHoldingGesture: Bool = false
    @State private var isPointerDown: Bool = false
    @State private var holdReturnTarget: MobileInputMode = .idle

    // W2-01 morph animatable drivers
    @State private var morphShape: CGFloat = 0        // 0 = +, 1 = ↑
    @State private var morphInkOpacity: Double = 1.0  // 0.2 = disabled, 1.0 = add/ready
    @State private var morphReadyAmount: Double = 0.0 // 0 = no gradient, 1 = gradient circle

    // W2-04 mic ↔ keyboard morph driver (0 = mic, 1 = keyboard)
    @State private var micMorphProgress: CGFloat = 1.0

    // Exact tokens from sipplay-mobile-input-bar.html
    private let idleHeight: CGFloat = 55
    private let expandedHeight: CGFloat = 102
    private let idleShellH: CGFloat = 53
    private let expandedShellH: CGFloat = 100
    private let idleRadius: CGFloat = 26.5
    private let expandedRadius: CGFloat = 20
    private let shellFill = Color(hex: 0x1B1818).opacity(0.80)
    private let holdDelaySec: TimeInterval = 0.160
    private let cancelThresholdPt: CGFloat = 56
    private let enterShift: CGFloat = 6

    private var isExpanded: Bool {
        mode == .input || mode == .record
    }

    private var currentHeight: CGFloat {
        isExpanded ? expandedHeight : idleHeight
    }

    private var currentShellHeight: CGFloat {
        isExpanded ? expandedShellH : idleShellH
    }

    private var currentRadius: CGFloat {
        isExpanded ? expandedRadius : idleRadius
    }

    private var hasText: Bool {
        !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    private var actionState: PlusSendState {
        if mode == .input {
            if hasText { return .ready }
            return isComposerFocused ? .disabled : .add
        }
        return .add
    }

    private var shellAnimation: Animation {
        reduceMotion
            ? .linear(duration: 0)
            : (isExpanded ? MotionTokens.composerExpand : MotionTokens.composerCollapse)
    }

    var body: some View {
        ZStack(alignment: .bottom) {
            // 1. Morphing Frosted Shell (bottom-anchored, grows upward 55 -> 102)
            RoundedRectangle(cornerRadius: currentRadius, style: .continuous)
                .fill(shellFill)
                .background(
                    .ultraThinMaterial,
                    in: RoundedRectangle(cornerRadius: currentRadius, style: .continuous)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: currentRadius, style: .continuous)
                        .strokeBorder(Color.white.opacity(0.08), lineWidth: 0.6)
                )
                .frame(height: currentShellHeight)
                .padding(.vertical, 1)

            // 2. Clipped Layers matching exact 343x55 / 343x102 coordinate system
            ZStack {
                // Layer A: IDLE ("Hold to talk")
                idleLayer
                    .opacity(mode == .idle ? 1 : 0)
                    .offset(y: mode == .idle ? 0 : -enterShift * 0.6)
                    .allowsHitTesting(mode == .idle)

                // Layer B: RECORD (W2-05 44-bar live waveform + Release to Send / swipe up to Cancel)
                recordLayer
                    .opacity(mode == .record ? 1 : 0)
                    .offset(y: mode == .record ? 0 : enterShift)
                    .allowsHitTesting(false)

                // Layer C: INPUT (Composer + Bulb + Jaylo + Mojito + Voice wave btn + W2-01 action btn)
                inputLayer
                    .opacity(mode == .input ? 1 : 0)
                    .offset(y: mode == .input ? 0 : enterShift)
                    .allowsHitTesting(mode == .input)
            }
            .frame(maxWidth: .infinity, minHeight: currentHeight, maxHeight: currentHeight)
            .clipShape(RoundedRectangle(cornerRadius: currentRadius, style: .continuous))
        }
        .frame(maxWidth: .infinity)
        .frame(height: currentHeight, alignment: .bottom)
        .animation(shellAnimation, value: mode)
        .onChange(of: text) { _, _ in syncActionMorph() }
        .onChange(of: isComposerFocused) { _, _ in syncActionMorph() }
        .onChange(of: mode) { _, newMode in
            syncActionMorph()
            syncMicMorph(for: newMode)
        }
        .onAppear {
            syncActionMorph(instant: true)
            syncMicMorph(for: mode, instant: true)
        }
        .onDisappear {
            cancelHoldTimer()
        }
    }

    // MARK: - Layer A: Idle ("Hold to talk" + W2-04 keyboard morph button)

    private var idleLayer: some View {
        ZStack {
            // Centered "Hold to talk" label
            Text("Hold to talk")
                .font(.system(size: 14, weight: .regular))
                .foregroundColor(.white)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .allowsHitTesting(false)

            HStack(spacing: 0) {
                // Left hold/tap gesture area (up to right-side toggle slot)
                Color.clear
                    .contentShape(Rectangle())
                    .gesture(holdOrTapGesture(returnMode: .idle, tapAction: {
                        transition(to: .input, focusInput: true)
                    }))

                // Right slot: W2-04 Keyboard ↔ Mic morph button (30x30)
                Button {
                    transition(to: .input, focusInput: true)
                } label: {
                    ZStack {
                        Circle()
                            .fill(Color.white.opacity(0.10))
                        MicKeyboardMorphIcon(progress: micMorphProgress)
                            .frame(width: 30, height: 30)
                    }
                    .frame(width: 30, height: 30)
                }
                .buttonStyle(PressBounceButtonStyle(pressedScale: 0.90))
                .padding(.trailing, 12)
                .accessibilityLabel("Switch to keyboard")

                // Add (+) button matching idle slot (30x30)
                Button {
                    onTapPlus()
                } label: {
                    ZStack {
                        Circle()
                            .fill(Color.white.opacity(0.15))
                        PlusSendMorphGlyph(shape: 0, inkOpacity: 1.0)
                            .frame(width: 30, height: 30)
                    }
                    .frame(width: 30, height: 30)
                }
                .buttonStyle(PressBounceButtonStyle(pressedScale: 0.90))
                .padding(.trailing, 12)
                .accessibilityLabel("Add")
            }
        }
    }

    // MARK: - Layer B: Record (W2-05 Exact 44-Bar Waveform + Cancel Threshold Caption)

    private var recordLayer: some View {
        VStack(spacing: 0) {
            SipplayVoiceWave44(isActive: mode == .record && !reduceMotion)
                .frame(height: 28)
                .padding(.top, 22)
                .padding(.horizontal, 28)

            Spacer()

            HStack(spacing: 4) {
                Text("Release to Send,")
                    .foregroundColor(.white.opacity(isCancelArmed ? 0.35 : 0.60))
                Text("swipe up to Cancel")
                    .foregroundColor(.white.opacity(isCancelArmed ? 0.92 : 0.60))
            }
            .font(.system(size: 14, weight: .regular))
            .animation(.easeOut(duration: 0.14), value: isCancelArmed)
            .padding(.bottom, 16)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    // MARK: - Layer C: Input (Composer + Voice Wave Entry + Chips + W2-01 Morph Button)

    private var inputLayer: some View {
        VStack(spacing: 0) {
            // Top Row: Multi-line composer + top-right 5-bar voice icon (empty state only)
            HStack(alignment: .top, spacing: 8) {
                TextField(
                    "",
                    text: $text,
                    prompt: Text("Your message")
                        .foregroundColor(.white.opacity(0.40)),
                    axis: .vertical
                )
                .font(.system(size: 14, weight: .regular))
                .foregroundColor(.white)
                .tint(.white)
                .lineLimit(1...2)
                .lineSpacing(3)
                .focused($isComposerFocused)
                .submitLabel(.send)
                .onSubmit {
                    if hasText { onSendText() }
                }
                .padding(.top, 12)
                .padding(.leading, 12)
                .padding(.trailing, hasText ? 12 : 4)

                if !hasText {
                    // Top-right 5-bar voice-wave button: tap -> idle voice, hold >160ms -> record!
                    Color.clear
                        .frame(width: 30, height: 30)
                        .overlay {
                            VoiceWaveEntryIcon()
                                .foregroundColor(.white)
                        }
                        .contentShape(Circle())
                        .gesture(holdOrTapGesture(returnMode: .input, tapAction: {
                            transition(to: .idle, focusInput: false)
                        }))
                        .padding(.top, 7)
                        .padding(.trailing, 12)
                        .transition(.opacity)
                        .accessibilityLabel("Switch to voice")
                }
            }
            .frame(height: 52, alignment: .top)

            Spacer(minLength: 0)

            // Bottom Chip Row: Bulb + Jaylo + Mojito + Spacer + W2-01 Action Button
            HStack(spacing: 8) {
                // W3-13 Inspiration Bulb Chip (30x30)
                InspirationBulbChip(isOn: isBulbOn, zapTrigger: boltZapTrigger) {
                    withAnimation(.spring(duration: 0.34, bounce: 0.38)) {
                        isBulbOn.toggle()
                        if isBulbOn { boltZapTrigger += 1 }
                    }
                    onToggleBulb(isBulbOn)
                }

                // Persona Chip (Jaylo br...)
                Menu {
                    ForEach(personas, id: \.self) { persona in
                        Button {
                            selectedPersona = persona
                        } label: {
                            HStack {
                                Text(persona)
                                if selectedPersona == persona {
                                    Image(systemName: "checkmark")
                                }
                            }
                        }
                    }
                } label: {
                    HStack(spacing: 4.5) {
                        Image("avatar_jaylo")
                            .resizable()
                            .scaledToFill()
                            .frame(width: 16, height: 16)
                            .clipShape(Circle())

                        Text(selectedPersona)
                            .font(.system(size: 12, weight: .regular))
                            .foregroundColor(.white.opacity(0.72))
                            .lineLimit(1)
                    }
                    .padding(.leading, 6)
                    .padding(.trailing, 9)
                    .frame(height: 28)
                    .background(
                        Capsule(style: .continuous)
                            .fill(Color.white.opacity(0.03))
                            .overlay(
                                Capsule(style: .continuous)
                                    .strokeBorder(Color.white.opacity(0.10), lineWidth: 1)
                            )
                    )
                }
                .buttonStyle(PressBounceButtonStyle(pressedScale: 0.94))

                // Mojito Model Chip
                Menu {
                    ForEach(models, id: \.self) { model in
                        Button {
                            selectedModel = model
                        } label: {
                            HStack {
                                Text(model)
                                if selectedModel == model {
                                    Image(systemName: "checkmark")
                                }
                            }
                        }
                    }
                } label: {
                    HStack(spacing: 5) {
                        Image("icon_chat_mojito")
                            .resizable()
                            .scaledToFit()
                            .frame(width: 12, height: 12.5)

                        Text(selectedModel)
                            .font(.system(size: 12, weight: .regular))
                            .foregroundColor(.white.opacity(0.72))
                            .lineLimit(1)
                    }
                    .padding(.leading, 7)
                    .padding(.trailing, 9)
                    .frame(height: 28)
                    .background(
                        Capsule(style: .continuous)
                            .fill(Color.white.opacity(0.03))
                            .overlay(
                                Capsule(style: .continuous)
                                    .strokeBorder(Color.white.opacity(0.10), lineWidth: 1)
                            )
                    )
                }
                .buttonStyle(PressBounceButtonStyle(pressedScale: 0.94))

                Spacer(minLength: 4)

                // W2-01 Exact + / Disabled Arrow / Ready Gradient Arrow Button (30x30)
                Button {
                    if actionState == .ready {
                        onSendText()
                    } else if actionState == .add {
                        onTapPlus()
                    }
                } label: {
                    ZStack {
                        // Subtle frosted base (fades out as gradient circle fades in)
                        Circle()
                            .fill(Color.white.opacity(actionState == .add ? 0.04 : 0.15))
                            .overlay(
                                Circle()
                                    .strokeBorder(Color.white.opacity(0.10), lineWidth: 1)
                            )
                            .opacity(1.0 - morphReadyAmount)

                        // Ready gradient circle (#CF78F4 -> #EC5844)
                        Circle()
                            .fill(MotionTokens.sendReadyGradient)
                            .opacity(morphReadyAmount)

                        // Morphing glyph (+ <-> ↑)
                        PlusSendMorphGlyph(shape: morphShape, inkOpacity: morphInkOpacity)
                            .frame(width: 30, height: 30)
                    }
                    .frame(width: 30, height: 30)
                }
                .buttonStyle(PressBounceButtonStyle(pressedScale: 0.90))
                .accessibilityLabel(actionState == .ready ? "Send" : (actionState == .disabled ? "Cannot send" : "Add"))
            }
            .padding(.horizontal, 12)
            .padding(.bottom, 11)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    // MARK: - Hold / Tap / Swipe-Up-Cancel Gesture

    private func holdOrTapGesture(returnMode: MobileInputMode, tapAction: @escaping () -> Void) -> some Gesture {
        DragGesture(minimumDistance: 0)
            .onChanged { value in
                if !isPointerDown {
                    isPointerDown = true
                    holdReturnTarget = returnMode
                    recordReturnMode = returnMode
                    isCancelArmed = false
                    startHoldTimer()
                }
                let upDistance = -value.translation.height
                if isHoldingGesture {
                    let armed = upDistance >= cancelThresholdPt
                    if armed != isCancelArmed {
                        isCancelArmed = armed
                    }
                }
            }
            .onEnded { value in
                let wasHolding = isHoldingGesture
                let armed = isCancelArmed
                let moved = hypot(value.translation.width, value.translation.height)
                cancelHoldTimer()
                isPointerDown = false
                isHoldingGesture = false
                isCancelArmed = false

                if wasHolding {
                    if armed {
                        onCancelVoice()
                    } else {
                        onSendVoice()
                    }
                    transition(to: recordReturnMode, focusInput: false)
                } else if moved <= 10 {
                    tapAction()
                }
            }
    }

    private func startHoldTimer() {
        cancelHoldTimer()
        holdTimer = Timer.scheduledTimer(withTimeInterval: holdDelaySec, repeats: false) { _ in
            Task { @MainActor in
                guard isPointerDown else { return }
                isHoldingGesture = true
                recordReturnMode = holdReturnTarget
                transition(to: .record, focusInput: false)
            }
        }
    }

    private func cancelHoldTimer() {
        holdTimer?.invalidate()
        holdTimer = nil
    }

    private func transition(to next: MobileInputMode, focusInput: Bool) {
        if next != .input {
            isComposerFocused = false
        }
        withAnimation(shellAnimation) {
            mode = next
        }
        if focusInput && next == .input {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.08) {
                isComposerFocused = true
            }
        }
    }

    // MARK: - W2-01 & W2-04 Morph Sync

    private func syncActionMorph(instant: Bool = false) {
        let targetShape: CGFloat = actionState == .add ? 0.0 : 1.0
        let targetInk: Double = actionState == .disabled ? 0.20 : 1.0
        let targetReady: Double = actionState == .ready ? 1.0 : 0.0

        if instant || reduceMotion {
            morphShape = targetShape
            morphInkOpacity = targetInk
            morphReadyAmount = targetReady
            return
        }

        withAnimation(MotionTokens.sendMorph) {
            morphShape = targetShape
        }
        let inkDelay = actionState == .disabled ? 0.36 * 0.15 : 0.0
        withAnimation(MotionTokens.sendInk.delay(inkDelay)) {
            morphInkOpacity = targetInk
        }
        withAnimation(MotionTokens.sendInk) {
            morphReadyAmount = targetReady
        }
    }

    private func syncMicMorph(for newMode: MobileInputMode, instant: Bool = false) {
        let target: CGFloat = (newMode == .idle) ? 1.0 : 0.0
        if instant || reduceMotion {
            micMorphProgress = target
            return
        }
        withAnimation(.timingCurve(0.4, 0, 0.2, 1, duration: 0.42)) {
            micMorphProgress = target
        }
    }
}

// MARK: - W2-01 Exact Stencil Morph (+ <-> ↑)

private struct PlusSendMorphGlyph: View, Animatable {
    var shape: CGFloat
    var inkOpacity: Double

    var animatableData: AnimatablePair<CGFloat, Double> {
        get { AnimatablePair(shape, inkOpacity) }
        set {
            shape = newValue.first
            inkOpacity = newValue.second
        }
    }

    var body: some View {
        Canvas { ctx, size in
            let p = max(0, min(1, shape))
            let fold = smoothstep((p - 0.1) / 0.9)
            let sx = size.width / 30.0
            let sy = size.height / 30.0

            let x = mix(15.0, 14.999, fold)
            let junction = mix(15.0, 9.02832, fold)
            let strokeW = mix(1.3, 1.5, fold)
            let upper = 5.625 * (1.0 - smoothstep(p / 0.3))
            let startY = junction - upper + strokeW * 0.45 * fold
            let endY = mix(20.625, 21.0283, fold)

            var shaft = Path()
            shaft.move(to: CGPoint(x: x * sx, y: startY * sy))
            shaft.addLine(to: CGPoint(x: x * sx, y: endY * sy))

            var arms = Path()
            arms.move(to: CGPoint(x: mix(9.375, 8.99902, fold) * sx, y: mix(15.0, 14.0283, fold) * sy))
            arms.addLine(to: CGPoint(x: x * sx, y: junction * sy))
            arms.addLine(to: CGPoint(x: mix(20.625, 20.999, fold) * sx, y: mix(15.0, 14.0283, fold) * sy))

            let style = StrokeStyle(lineWidth: strokeW * sx, lineCap: .round, lineJoin: .round)
            let color = Color.white.opacity(max(0, min(1, inkOpacity)))
            ctx.stroke(shaft, with: .color(color), style: style)
            ctx.stroke(arms, with: .color(color), style: style)
        }
    }

    private func mix(_ a: CGFloat, _ b: CGFloat, _ t: CGFloat) -> CGFloat { a + (b - a) * t }
    private func smoothstep(_ v: CGFloat) -> CGFloat {
        let t = max(0, min(1, v))
        return t * t * (3 - 2 * t)
    }
}

// MARK: - W2-04 Exact Mic <-> Keyboard Morph Icon

private struct MicKeyboardMorphIcon: View, Animatable {
    var progress: CGFloat

    var animatableData: CGFloat {
        get { progress }
        set { progress = newValue }
    }

    var body: some View {
        Canvas { ctx, size in
            let p = max(0, min(1, progress))
            let sx = size.width / 30.0
            let sy = size.height / 30.0

            // Center capsule -> center key dot
            let bodyP = phase(p, 0, 0.74)
            let hole = 1.0 - phase(p, 0.05, 0.56)
            let cx = mix(14.6484, 15.0, bodyP)
            let cy = mix(12.8906, 11.25, bodyP)
            let ow = mix(7.7344, 2.5, bodyP)
            let oh = mix(11.25, 2.5, bodyP)
            let iw = 5.1347 * hole
            let ih = 8.6504 * hole

            var capsulePath = Path(roundedRect: CGRect(x: (cx - ow/2)*sx, y: (cy - oh/2)*sy, width: ow*sx, height: oh*sy), cornerSize: CGSize(width: min(ow,oh)/2*sx, height: min(ow,oh)/2*sy))
            if iw > 0.1 && ih > 0.1 {
                capsulePath.addPath(Path(roundedRect: CGRect(x: (cx - iw/2)*sx, y: (cy - ih/2)*sy, width: iw*sx, height: ih*sy), cornerSize: CGSize(width: min(iw,ih)/2*sx, height: min(iw,ih)/2*sy)))
            }
            ctx.fill(capsulePath, with: .color(.white), style: FillStyle(eoFill: true))

            // Mic cradle (fades and flattens as keyboard opens)
            let vanish = 1.0 - phase(p, 0.2, 0.58)
            if vanish > 0.01 {
                var cradle = Path()
                cradle.addArc(center: CGPoint(x: 14.65*sx, y: 14.8*sy), radius: 5.7*sx, startAngle: .degrees(160), endAngle: .degrees(20), clockwise: true)
                var stem = Path()
                stem.move(to: CGPoint(x: 14.65*sx, y: 20.5*sy))
                stem.addLine(to: CGPoint(x: 14.65*sx, y: 22.6*sy))
                let st = StrokeStyle(lineWidth: 1.35 * sx, lineCap: .round)
                ctx.stroke(cradle, with: .color(.white.opacity(vanish)), style: st)
                ctx.stroke(stem, with: .color(.white.opacity(vanish)), style: st)
            }

            // Spacebar
            let barP = phase(p, 0.27, 0.82)
            let spaceAlpha = phase(p, 0.27, 0.55)
            if spaceAlpha > 0.01 {
                let sw = mix(1.3, 8.75, barP)
                let rect = CGRect(x: mix(14.35, 10.625, barP)*sx, y: 21.25*sy, width: sw*sx, height: 1.61*sy)
                ctx.fill(Path(roundedRect: rect, cornerRadius: 0.8*sy), with: .color(.white.opacity(spaceAlpha)))
            }

            // 5 key dots
            for i in 0..<5 {
                let isCenter = i == 0
                let isTop = i == 1 || i == 2
                let start: CGFloat = isCenter ? 0.17 : (isTop ? 0.22 : 0.32)
                let spread = phase(p, start, isCenter ? 0.8 : (isTop ? 0.9 : 1.0))
                let tx: CGFloat = isCenter ? 15.0 : (i % 2 == 1 ? 8.75 : 21.25)
                let ty: CGFloat = isTop ? 11.25 : 16.25
                let r = 1.25 * phase(p, start, start + 0.39)
                let a = phase(p, start, start + 0.28)
                if a > 0.01 && r > 0.05 {
                    let dx = mix(14.6484, tx, spread)
                    let dy = mix(isTop ? 11.6 : 15.3, ty, spread)
                    let dot = Path(ellipseIn: CGRect(x: (dx - r)*sx, y: (dy - r)*sy, width: r*2*sx, height: r*2*sy))
                    ctx.fill(dot, with: .color(.white.opacity(a)))
                }
            }
        }
    }

    private func mix(_ a: CGFloat, _ b: CGFloat, _ t: CGFloat) -> CGFloat { a + (b - a) * t }
    private func phase(_ p: CGFloat, _ s: CGFloat, _ e: CGFloat) -> CGFloat {
        let t = max(0, min(1, (p - s) / max(0.0001, e - s)))
        return t * t * (3 - 2 * t)
    }
}

// MARK: - Top-Right 5-Bar Voice Entry Icon (exact SVG rects)

private struct VoiceWaveEntryIcon: View {
    private let bars: [(x: CGFloat, y: CGFloat, h: CGFloat)] = [
        (2.2, 6.8, 6.4),
        (5.7, 3.5, 13.0),
        (9.2, 7.5, 5.0),
        (12.7, 5.5, 9.0),
        (16.2, 8.2, 3.6),
    ]

    var body: some View {
        Canvas { ctx, _ in
            for b in bars {
                let rect = CGRect(x: b.x, y: b.y, width: 1.6, height: b.h)
                ctx.fill(Path(roundedRect: rect, cornerRadius: 0.8), with: .color(.white))
            }
        }
        .frame(width: 20, height: 20)
    }
}

// MARK: - W3-13 Inspiration Bulb Chip (exact 48x48 SVG paths, bolt cutout, purple-pink glow)

private struct InspirationBulbChip: View {
    var isOn: Bool
    var zapTrigger: Int
    var action: () -> Void

    @State private var boltScale: CGFloat = 1.0
    @State private var boltAngle: Double = 0.0

    var body: some View {
        Button(action: action) {
            ZStack {
                Circle()
                    .fill(
                        isOn
                            ? Color(red: 29/255, green: 23/255, blue: 33/255).opacity(0.90)
                            : Color.clear
                    )
                    .background(
                        .ultraThinMaterial,
                        in: Circle()
                    )
                    .overlay(
                        Circle()
                            .strokeBorder(
                                isOn
                                    ? Color(red: 235/255, green: 130/255, blue: 255/255).opacity(0.42)
                                    : Color.white.opacity(0.10),
                                lineWidth: 1
                            )
                    )
                    .shadow(
                        color: isOn
                            ? Color(red: 232/255, green: 107/255, blue: 255/255).opacity(0.34)
                            : .clear,
                        radius: 7,
                        x: 0,
                        y: 4
                    )

                // Inner radial pink-purple glow (matching CSS .inner-glow)
                Circle()
                    .fill(
                        RadialGradient(
                            colors: [
                                Color(red: 238/255, green: 120/255, blue: 255/255).opacity(0.42),
                                .clear,
                            ],
                            center: UnitPoint(x: 0.5, y: 0.45),
                            startRadius: 0,
                            endRadius: 15
                        )
                    )
                    .opacity(isOn ? 1 : 0)
                    .scaleEffect(isOn ? 1.0 : 0.7)

                // Exact 48x48 SVG bulb rendered at 19x19pt (outline <-> solid gradient w/ true bolt cutout)
                ExactBulbGlyph(isOn: isOn, boltScale: boltScale, boltAngle: boltAngle)
                    .frame(width: 19, height: 19)
            }
            .frame(width: 30, height: 30)
        }
        .buttonStyle(PressBounceButtonStyle(pressedScale: 0.90))
        .animation(.timingCurve(0.22, 1.0, 0.36, 1.0, duration: 0.28), value: isOn)
        .onChange(of: zapTrigger) { _, _ in
            boltScale = 0.72
            boltAngle = -6
            withAnimation(.timingCurve(0.34, 1.56, 0.64, 1.0, duration: 0.20)) {
                boltScale = 1.16
                boltAngle = 3
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.20) {
                withAnimation(.timingCurve(0.34, 1.56, 0.64, 1.0, duration: 0.22)) {
                    boltScale = 1.0
                    boltAngle = 0
                }
            }
        }
        .accessibilityLabel("Inspiration mode")
    }
}

private struct ExactBulbGlyph: View {
    var isOn: Bool
    var boltScale: CGFloat
    var boltAngle: Double

    private let offGray = Color(hex: 0x757575)
    private let onPink = Color(hex: 0xE566FF)

    var body: some View {
        Canvas { ctx, size in
            let sx = size.width / 48.0
            let sy = size.height / 48.0

            if isOn {
                // Solid bulb with true transparent lightning-bolt cutout
                ctx.drawLayer { layer in
                    let solidPath = Self.solidBulbPath(sx: sx, sy: sy)
                    let grad = Gradient(stops: [
                        .init(color: .white, location: 0.0),
                        .init(color: Color(hex: 0xF7C6FF), location: 0.48),
                        .init(color: Color(hex: 0xE566FF), location: 1.0),
                    ])
                    layer.fill(
                        solidPath,
                        with: .linearGradient(
                            grad,
                            startPoint: CGPoint(x: 24 * sx, y: 8 * sy),
                            endPoint: CGPoint(x: 24 * sx, y: 33 * sy)
                        )
                    )

                    // Punch out lightning bolt around transform-origin (24, 20)
                    layer.blendMode = .destinationOut
                    layer.fill(
                        Self.boltPath(sx: sx, sy: sy, scale: boltScale, angleDeg: boltAngle),
                        with: .color(.white)
                    )
                }

                // Active base bar (#E566FF, scaleX 1.08 around x=24)
                let barW: CGFloat = 11.0 * 1.08
                let barRect = CGRect(
                    x: (24.0 - barW / 2.0) * sx,
                    y: 35.8 * sy,
                    width: barW * sx,
                    height: 2.8 * sy
                )
                ctx.fill(Path(roundedRect: barRect, cornerRadius: 1.4 * sy), with: .color(onPink))
            } else {
                // Inactive outline bulb (#757575, stroke-width 2.6, round cap/join)
                ctx.stroke(
                    Self.outlineBulbPath(sx: sx, sy: sy),
                    with: .color(offGray),
                    style: StrokeStyle(lineWidth: 2.6 * sx, lineCap: .round, lineJoin: .round)
                )

                // Inactive solid lightning bolt (#757575)
                ctx.fill(
                    Self.boltPath(sx: sx, sy: sy, scale: 1.0, angleDeg: 0.0),
                    with: .color(offGray)
                )

                // Inactive base bar (#757575)
                let barRect = CGRect(x: 18.5 * sx, y: 35.8 * sy, width: 11.0 * sx, height: 2.8 * sy)
                ctx.fill(Path(roundedRect: barRect, cornerRadius: 1.4 * sy), with: .color(offGray))
            }
        }
    }

    private static func outlineBulbPath(sx: CGFloat, sy: CGFloat) -> Path {
        var p = Path()
        func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * sx, y: y * sy) }
        p.move(to: pt(24, 9.5))
        p.addCurve(to: pt(12.5, 20.55), control1: pt(17.65, 9.5), control2: pt(12.5, 14.45))
        p.addCurve(to: pt(17.75, 29.8), control1: pt(12.5, 24.45), control2: pt(14.6, 27.85))
        p.addCurve(to: pt(18.85, 31.52), control1: pt(18.35, 30.18), control2: pt(18.75, 30.82))
        p.addLine(to: pt(19.05, 32.8))
        p.addLine(to: pt(28.95, 32.8))
        p.addLine(to: pt(29.15, 31.52))
        p.addCurve(to: pt(30.25, 29.8), control1: pt(29.25, 30.82), control2: pt(29.65, 30.18))
        p.addCurve(to: pt(35.5, 20.55), control1: pt(33.4, 27.85), control2: pt(35.5, 24.45))
        p.addCurve(to: pt(24, 9.5), control1: pt(35.5, 14.45), control2: pt(30.35, 9.5))
        p.closeSubpath()
        return p
    }

    private static func solidBulbPath(sx: CGFloat, sy: CGFloat) -> Path {
        var p = Path()
        func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * sx, y: y * sy) }
        p.move(to: pt(24, 8.3))
        p.addCurve(to: pt(11.3, 20.55), control1: pt(17.0, 8.3), control2: pt(11.3, 13.78))
        p.addCurve(to: pt(17.12, 30.82), control1: pt(11.3, 24.88), control2: pt(13.62, 28.66))
        p.addCurve(to: pt(17.93, 32.08), control1: pt(17.56, 31.1), control2: pt(17.86, 31.56))
        p.addLine(to: pt(18.18, 33.8))
        p.addLine(to: pt(29.82, 33.8))
        p.addLine(to: pt(30.07, 32.08))
        p.addCurve(to: pt(30.88, 30.82), control1: pt(30.14, 31.56), control2: pt(30.44, 31.1))
        p.addCurve(to: pt(36.7, 20.55), control1: pt(34.38, 28.66), control2: pt(36.7, 24.88))
        p.addCurve(to: pt(24, 8.3), control1: pt(36.7, 13.78), control2: pt(31.0, 8.3))
        p.closeSubpath()
        return p
    }

    private static func boltPath(sx: CGFloat, sy: CGFloat, scale: CGFloat, angleDeg: Double) -> Path {
        var p = Path()
        p.move(to: CGPoint(x: 25.2, y: 14.5))
        p.addLine(to: CGPoint(x: 19.8, y: 21.4))
        p.addLine(to: CGPoint(x: 23.6, y: 21.4))
        p.addLine(to: CGPoint(x: 22.5, y: 26.5))
        p.addLine(to: CGPoint(x: 28.2, y: 19.6))
        p.addLine(to: CGPoint(x: 24.3, y: 19.6))
        p.closeSubpath()

        let rad = CGFloat(angleDeg * .pi / 180.0)
        var t = CGAffineTransform.identity
        t = t.scaledBy(x: sx, y: sy)
        t = t.translatedBy(x: 24, y: 20)
        t = t.rotated(by: rad)
        t = t.scaledBy(x: scale, y: scale)
        t = t.translatedBy(x: -24, y: -20)
        return p.applying(t)
    }
}

// MARK: - W2-05 Exact 44-Bar Waveform (source heights + 6.9s speech-beat envelope)

private struct SipplayVoiceWave44: View {
    var isActive: Bool

    // Verbatim WAVE_HEIGHTS from sipplay-mobile-input-bar.html
    private static let baseHeights: [Double] = [
        8, 12.80, 24, 8, 8, 12.80, 12.80, 24, 19.20, 11,
        4, 2, 2, 4, 2, 12.80, 24, 8, 8, 12.80,
        12.80, 25, 19.20, 11, 11, 4, 2, 2, 8, 12.80,
        24, 8, 8, 12.80, 12.80, 24, 8, 12.80, 24, 8,
        8, 12.80, 12.80, 24,
    ]

    private static let beats: [(center: Double, width: Double, gain: Double)] = [
        (0.28, 0.14, 0.90), (0.64, 0.19, 0.75), (1.02, 0.13, 1.00),
        (1.37, 0.22, 0.72), (1.86, 0.12, 0.94), (2.13, 0.18, 0.82),
        (2.61, 0.17, 0.95), (3.18, 0.18, 0.77), (3.51, 0.12, 1.00),
        (3.94, 0.21, 0.82), (4.23, 0.14, 0.66), (4.82, 0.19, 0.96),
        (5.16, 0.12, 0.78), (5.43, 0.15, 0.92), (6.19, 0.22, 0.87),
    ]

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30.0, paused: !isActive)) { context in
            let t = isActive ? context.date.timeIntervalSinceReferenceDate : 0
            Canvas { ctx, size in
                let count = Self.baseHeights.count
                let barW: CGFloat = 1.5
                let totalPitch = size.width / CGFloat(max(1, count - 1))
                let midY = size.height / 2.0

                for i in 0..<count {
                    let h = isActive ? animatedHeight(index: i, time: t) : Self.baseHeights[i]
                    let cx = CGFloat(i) * totalPitch
                    let rect = CGRect(x: cx - barW/2, y: midY - CGFloat(h)/2, width: barW, height: CGFloat(h))
                    ctx.fill(Path(roundedRect: rect, cornerRadius: 0.75), with: .color(.white))
                }
            }
        }
    }

    private func animatedHeight(index i: Int, time: Double) -> Double {
        let base = Self.baseHeights[i]
        let delay = pseudoRand(i, seed: 11) * 0.13
        let rate = 2.7 + pseudoRand(i, seed: 4) * 2.5
        let phase = pseudoRand(i, seed: 7) * 17.0
        let level = demoLevel(time - delay)
        let noiseA = smoothNoise(time * rate + phase, seed: i + 101)
        let noiseB = smoothNoise(time * 6.3 + phase, seed: i + 203)
        let presence = 0.35 + 0.65 * smoothNoise(time * 0.93 + phase, seed: i + 307)
        let local = 0.08 + 0.68 * pow(noiseA, 1.8) + 0.24 * noiseB * noiseA
        let contour = 0.22 * (base - 2.0) / 23.0 + 0.78 * local
        return min(25.0, max(2.0, 2.0 + 23.0 * level * pow(contour, 1.5) * presence * 2.2))
    }

    private func demoLevel(_ raw: Double) -> Double {
        let t = ((raw.truncatingRemainder(dividingBy: 6.9)) + 6.9).truncatingRemainder(dividingBy: 6.9)
        var sum = 0.0
        for b in Self.beats {
            let d = (t - b.center) / b.width
            sum += b.gain * exp(-(d * d))
        }
        return min(1.0, max(0.0, sum))
    }

    private func pseudoRand(_ n: Int, seed: Int) -> Double {
        let v = sin(Double(n) * 127.1 + Double(seed) * 311.7) * 43758.5453
        return v - floor(v)
    }

    private func smoothNoise(_ t: Double, seed: Int) -> Double {
        let n = Int(floor(t))
        let f = t - Double(n)
        let e = f * f * (3.0 - 2.0 * f)
        let a = pseudoRand(n, seed: seed)
        let b = pseudoRand(n + 1, seed: seed)
        return a + (b - a) * e
    }
}
