import SwiftUI

enum DesignTokens {
    // Core Surfaces
    static let background = Color.black
    static let cardSurface = Color(hex: 0x171619)
    static let pillFill = Color.white.opacity(0.10)
    static let badgeFill = Color.black.opacity(0.52)

    // Typography Colors
    static let textPrimary = Color(hex: 0xF8F9FA)
    static let textSoft = Color(hex: 0xF4F5F7)
    static let textBody = Color(hex: 0xE4E3E7)
    static let textSubtitle = Color(hex: 0xCED4DC)
    static let textMuted = Color(hex: 0xA5ACB6)
    static let textTimestamp = Color(hex: 0x9F95AA)

    // Accent Colors
    static let accentPink = Color(hex: 0xED78F4)
    static let accentPlum = Color(hex: 0xB87BB3)
    static let accentGold = Color(hex: 0xFFCB8E)
    static let accentChampagne = Color(hex: 0xF1DCC3)

    // Gradient Scrims
    static let familyCardScrim = LinearGradient(
        stops: [
            .init(color: .clear, location: 0.0),
            .init(color: .clear, location: 0.46),
            .init(color: Color(hex: 0x02050A).opacity(0.42), location: 0.72),
            .init(color: Color(hex: 0x02050A).opacity(0.96), location: 1.0),
        ],
        startPoint: .top,
        endPoint: .bottom
    )

    static let bannerScrim = LinearGradient(
        stops: [
            .init(color: Color(hex: 0x060303).opacity(0.72), location: 0.0),
            .init(color: Color(hex: 0x060303).opacity(0.48), location: 0.36),
            .init(color: Color(hex: 0x060303).opacity(0.08), location: 0.72),
            .init(color: .clear, location: 1.0),
        ],
        startPoint: .leading,
        endPoint: .trailing
    )

    static let mafiaTitleGradient = LinearGradient(
        colors: [
            Color(hex: 0xFFF7E6),
            Color(hex: 0xFFD8A2),
            Color(hex: 0xF0AC61),
        ],
        startPoint: .top,
        endPoint: .bottom
    )

    static let mafiaPillBorder = LinearGradient(
        colors: [
            Color(hex: 0xFFE3BE).opacity(0.9),
            Color(hex: 0xFFAE7C).opacity(0.55),
            Color(hex: 0xFFA65A).opacity(0.85),
        ],
        startPoint: .topLeading,
        endPoint: .bottomTrailing
    )

    static let topAuraGradient = LinearGradient(
        stops: [
            .init(color: Color(hex: 0xED78F4).opacity(0.0), location: 0.0),
            .init(color: Color(hex: 0xFFDAA2).opacity(0.28), location: 0.45),
            .init(color: Color.white.opacity(0.18), location: 1.0),
        ],
        startPoint: .topTrailing,
        endPoint: .bottomLeading
    )

    // Layout Metrics (from 375pt Figma frame)
    static let horizontalPadding: CGFloat = 12
    static let avatarSize: CGFloat = 30.5
    static let commentAvatarSize: CGFloat = 20
    static let chatButtonWidth: CGFloat = 65
    static let chatButtonHeight: CGFloat = 22
    static let familyCardWidth: CGFloat = 112
    static let familyCardHeight: CGFloat = 158
}

extension Color {
    init(hex: UInt32, alpha: Double = 1.0) {
        let r = Double((hex >> 16) & 0xFF) / 255.0
        let g = Double((hex >> 8) & 0xFF) / 255.0
        let b = Double(hex & 0xFF) / 255.0
        self.init(.sRGB, red: r, green: g, blue: b, opacity: alpha)
    }
}
