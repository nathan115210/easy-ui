import SwiftUI

public enum EasyButtonVariant: String, CaseIterable, Sendable {
    case primary, secondary, ghost, destructive
}

public enum EasyButtonSize: String, CaseIterable, Sendable {
    case small, medium, large
}

/// Easy button — same variants and semantics as `@easy-ui/web` / `@easy-ui/native` `Button`.
///
/// Disable with the standard `.disabled(_:)` modifier. While `isLoading`, the button stays focusable,
/// ignores taps and announces `loadingLabel`.
public struct EasyButton: View {
    private let title: LocalizedStringKey
    private let variant: EasyButtonVariant
    private let size: EasyButtonSize
    private let isLoading: Bool
    private let fullWidth: Bool
    private let leadingIcon: Image?
    private let trailingIcon: Image?
    private let loadingLabel: LocalizedStringKey
    private let action: () -> Void

    public init(
        _ title: LocalizedStringKey,
        variant: EasyButtonVariant = .primary,
        size: EasyButtonSize = .medium,
        isLoading: Bool = false,
        fullWidth: Bool = false,
        leadingIcon: Image? = nil,
        trailingIcon: Image? = nil,
        loadingLabel: LocalizedStringKey = "Loading",
        action: @escaping () -> Void
    ) {
        self.title = title
        self.variant = variant
        self.size = size
        self.isLoading = isLoading
        self.fullWidth = fullWidth
        self.leadingIcon = leadingIcon
        self.trailingIcon = trailingIcon
        self.loadingLabel = loadingLabel
        self.action = action
    }

    public var body: some View {
        Button {
            guard !isLoading else { return }
            action()
        } label: {
            HStack(spacing: EasySpacing.s) {
                if isLoading {
                    ProgressView().controlSize(.small).accessibilityHidden(true)
                } else if let leadingIcon {
                    leadingIcon.accessibilityHidden(true)
                }
                Text(title).lineLimit(1)
                if let trailingIcon, !isLoading {
                    trailingIcon.accessibilityHidden(true)
                }
            }
        }
        .buttonStyle(EasyButtonStyle(variant: variant, size: size, fullWidth: fullWidth))
        .accessibilityValue(isLoading ? Text(loadingLabel) : Text(verbatim: ""))
    }
}

/// Exposed so products can style their own `Button`s: `.buttonStyle(EasyButtonStyle(variant: .secondary))`.
public struct EasyButtonStyle: ButtonStyle {
    public let variant: EasyButtonVariant
    public let size: EasyButtonSize
    public let fullWidth: Bool

    public init(variant: EasyButtonVariant = .primary, size: EasyButtonSize = .medium, fullWidth: Bool = false) {
        self.variant = variant
        self.size = size
        self.fullWidth = fullWidth
    }

    public func makeBody(configuration: Configuration) -> some View {
        EasyButtonBody(configuration: configuration, variant: variant, size: size, fullWidth: fullWidth)
    }

    /// Resting and pressed colors for a variant (pressed = web hover tokens).
    public struct Colors: Sendable {
        public let background: Color
        public let pressed: Color
        public let foreground: Color
        public let border: Color
        public let borderPressed: Color
    }

    public static func colors(for variant: EasyButtonVariant) -> Colors {
        switch variant {
        case .primary:
            Colors(background: EasyColor.backgroundBrand, pressed: EasyColor.backgroundBrandHover,
                   foreground: EasyColor.textOnBrand, border: EasyColor.backgroundBrand,
                   borderPressed: EasyColor.backgroundBrandHover)
        case .secondary:
            Colors(background: EasyColor.backgroundDefault, pressed: EasyColor.backgroundDefaultHover,
                   foreground: EasyColor.textBrand, border: EasyColor.borderBrand,
                   borderPressed: EasyColor.borderBrandHover)
        case .ghost:
            Colors(background: EasyColor.backgroundDefault, pressed: EasyColor.backgroundDefaultHover,
                   foreground: EasyColor.textBrand, border: EasyColor.backgroundDefault,
                   borderPressed: EasyColor.backgroundDefaultHover)
        case .destructive:
            Colors(background: EasyColor.backgroundAlertBold, pressed: EasyColor.backgroundAlertBoldHover,
                   foreground: EasyColor.textOnAlertBold, border: EasyColor.backgroundAlertBold,
                   borderPressed: EasyColor.backgroundAlertBoldHover)
        }
    }
}

private struct EasyButtonBody: View {
    let configuration: ButtonStyleConfiguration
    let variant: EasyButtonVariant
    let size: EasyButtonSize
    let fullWidth: Bool

    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.isFocused) private var isFocused
    @ScaledMetric(relativeTo: .body) private var horizontalPadding: CGFloat = EasySpacing.l

    var body: some View {
        let colors = EasyButtonStyle.colors(for: variant)
        let disabledFill = variant == .ghost ? EasyColor.backgroundDefault : EasyColor.backgroundDefaultDisabled
        let height: CGFloat = size == .large ? 52 : EasySizing.touchTarget // iOS keeps 44pt even for small

        configuration.label
            .easyTextStyle(size == .small ? .bodySmallStrong : .bodyMediumStrong)
            .foregroundStyle(isEnabled ? colors.foreground : EasyColor.textDefaultDisabled)
            .tint(isEnabled ? colors.foreground : EasyColor.textDefaultDisabled) // ProgressView ignores foregroundStyle
            .padding(.horizontal, size == .small ? EasySpacing.m : size == .large ? EasySpacing.xl : horizontalPadding)
            .frame(maxWidth: fullWidth ? .infinity : nil, minHeight: height)
            .background(
                RoundedRectangle(cornerRadius: EasyRadius.default)
                    .fill(isEnabled ? (configuration.isPressed ? colors.pressed : colors.background) : disabledFill)
            )
            .overlay(
                RoundedRectangle(cornerRadius: EasyRadius.default)
                    .strokeBorder(
                        isEnabled ? (configuration.isPressed ? colors.borderPressed : colors.border) : disabledFill,
                        lineWidth: EasySizing.borderWidthDefault
                    )
            )
            .contentShape(RoundedRectangle(cornerRadius: EasyRadius.default))
            .easyFocusRing(isFocused, cornerRadius: EasyRadius.default)
    }
}

#Preview("Button · Light") {
    EasyButtonGallery().padding()
}

#Preview("Button · Dark") {
    EasyButtonGallery().padding().background(EasyColor.backgroundBase).preferredColorScheme(.dark)
}

private struct EasyButtonGallery: View {
    var body: some View {
        VStack(alignment: .leading, spacing: EasySpacing.m) {
            ForEach(EasyButtonVariant.allCases, id: \.self) { variant in
                EasyButton(LocalizedStringKey(variant.rawValue.capitalized), variant: variant) {}
            }
            EasyButton("Add meal", leadingIcon: Image(systemName: "plus")) {}
            EasyButton("Placing order", isLoading: true) {}
            EasyButton("Disabled") {}.disabled(true)
            EasyButton("Checkout · 249 kr", size: .large, fullWidth: true) {}
        }
    }
}
