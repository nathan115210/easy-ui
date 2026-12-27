@_exported import EasyUITokens
import SwiftUI

// MARK: - Typography

/// Applies an Easy text style with Dynamic Type scaling anchored to the token's system text style.
struct EasyTextStyleModifier: ViewModifier {
    let token: EasyTextStyleToken
    @ScaledMetric private var size: CGFloat
    @ScaledMetric private var lineHeight: CGFloat

    init(_ style: EasyTextStyle) {
        token = style.token
        _size = ScaledMetric(wrappedValue: style.token.size, relativeTo: style.token.relativeTo)
        _lineHeight = ScaledMetric(wrappedValue: style.token.lineHeight, relativeTo: style.token.relativeTo)
    }

    func body(content: Content) -> some View {
        content
            .font(.system(size: size, weight: token.weight.fontWeight))
            // SwiftUI's default line height is ~1.2 × size; lineSpacing adds the remainder.
            .lineSpacing(max(0, lineHeight - size * 1.2))
            .underline(token.underline)
    }
}

public extension View {
    /// Apply one of the 15 Easy text styles (scales with Dynamic Type).
    func easyTextStyle(_ style: EasyTextStyle) -> some View {
        modifier(EasyTextStyleModifier(style))
    }

    /// Apply an Easy elevation, resolving the Light / Dark shadow from the color scheme.
    func easyElevation(_ token: EasyShadowToken) -> some View {
        modifier(EasyElevationModifier(token: token))
    }

    /// The Easy focus ring: 2pt `border-default-focus`, offset 2pt.
    func easyFocusRing(_ isFocused: Bool, cornerRadius: CGFloat) -> some View {
        overlay {
            if isFocused {
                RoundedRectangle(cornerRadius: cornerRadius + EasySizing.focusRingOffset)
                    .stroke(EasyColor.borderDefaultFocus, lineWidth: EasySizing.focusRingWidth)
                    .padding(-EasySizing.focusRingOffset - EasySizing.focusRingWidth / 2)
                    .accessibilityHidden(true)
            }
        }
    }
}

struct EasyElevationModifier: ViewModifier {
    let token: EasyShadowToken
    @Environment(\.colorScheme) private var colorScheme

    func body(content: Content) -> some View {
        let layer = token.layer(for: colorScheme)
        return content.shadow(color: layer.color.color, radius: layer.blur / 2, x: layer.x, y: layer.y)
    }
}
