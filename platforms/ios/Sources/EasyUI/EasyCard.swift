import SwiftUI

public enum EasyCardSurface: String, CaseIterable, Sendable {
    case base, elevated, interactive
}

public enum EasyCardPadding: String, CaseIterable, Sendable {
    case none, s, m, l

    var value: CGFloat {
        switch self {
        case .none: 0
        case .s: EasySpacing.s
        case .m: EasySpacing.l
        case .l: EasySpacing.xl
        }
    }
}

/// Easy card — the core surface for grouped content. `interactive` cards need an `action`.
public struct EasyCard<Content: View>: View {
    private let surface: EasyCardSurface
    private let padding: EasyCardPadding
    private let action: (() -> Void)?
    private let content: Content

    public init(
        surface: EasyCardSurface = .base,
        padding: EasyCardPadding = .m,
        action: (() -> Void)? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.surface = surface
        self.padding = padding
        self.action = action
        self.content = content()
    }

    public var body: some View {
        if surface == .interactive, let action {
            Button(action: action) {
                content.frame(maxWidth: .infinity, alignment: .leading)
            }
            .buttonStyle(EasyCardButtonStyle(padding: padding))
        } else {
            content
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(padding.value)
                .easyCardSurface(elevated: surface != .base, shadow: surface == .base ? nil : EasyElevation.md)
        }
    }
}

private struct EasyCardButtonStyle: ButtonStyle {
    let padding: EasyCardPadding

    func makeBody(configuration: Configuration) -> some View {
        EasyCardButtonBody(configuration: configuration, padding: padding)
    }
}

private struct EasyCardButtonBody: View {
    let configuration: ButtonStyleConfiguration
    let padding: EasyCardPadding
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.isFocused) private var isFocused

    var body: some View {
        configuration.label
            .foregroundStyle(isEnabled ? EasyColor.textDefault : EasyColor.textDefaultDisabled)
            .padding(padding.value)
            .frame(minHeight: EasySizing.touchTarget)
            .easyCardSurface(
                elevated: true,
                shadow: configuration.isPressed ? EasyElevation.lg : EasyElevation.sm,
                fill: !isEnabled ? EasyColor.backgroundDefaultDisabled
                    : configuration.isPressed ? EasyColor.backgroundMediumSelected : EasyColor.backgroundElevated
            )
            .contentShape(RoundedRectangle(cornerRadius: EasyRadius.m))
            .easyFocusRing(isFocused, cornerRadius: EasyRadius.m)
    }
}

private extension View {
    func easyCardSurface(elevated: Bool, shadow: EasyShadowToken?, fill: Color = EasyColor.backgroundElevated) -> some View {
        background(
            RoundedRectangle(cornerRadius: EasyRadius.m)
                .fill(fill)
                .modifier(OptionalElevation(token: shadow))
        )
        .overlay(
            RoundedRectangle(cornerRadius: EasyRadius.m)
                .strokeBorder(elevated ? EasyColor.borderElevated : EasyColor.borderMedium, lineWidth: EasySizing.borderWidthDefault)
        )
    }
}

private struct OptionalElevation: ViewModifier {
    let token: EasyShadowToken?

    func body(content: Content) -> some View {
        if let token { content.easyElevation(token) } else { content }
    }
}

#Preview("Card · Light") {
    EasyCardGallery().padding()
}

#Preview("Card · Dark") {
    EasyCardGallery().padding().background(EasyColor.backgroundBase).preferredColorScheme(.dark)
}

private struct EasyCardGallery: View {
    var body: some View {
        VStack(spacing: EasySpacing.l) {
            ForEach(EasyCardSurface.allCases, id: \.self) { surface in
                EasyCard(surface: surface, action: surface == .interactive ? {} : nil) {
                    VStack(alignment: .leading, spacing: EasySpacing.xs) {
                        HStack {
                            Text("Salmon & dill bowl").easyTextStyle(.headingXSmall)
                            Spacer()
                            EasyBadge("Ready", tone: .positive)
                        }
                        Text("surface: \(surface.rawValue)").easyTextStyle(.bodySmall).foregroundStyle(EasyColor.textMedium)
                        Text("129 kr").easyTextStyle(.bodyMediumStrong)
                    }
                }
            }
        }
        .frame(maxWidth: 360)
    }
}
