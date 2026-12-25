import SwiftUI

public enum EasyBadgeTone: String, CaseIterable, Sendable {
    case neutral, brand, positive, warning, negative, info
}

public enum EasyBadgeEmphasis: String, CaseIterable, Sendable {
    case subtle, bold
}

/// Easy badge — short status text. Color is never the only signal: always pass text.
public struct EasyBadge: View {
    private let text: LocalizedStringKey
    private let tone: EasyBadgeTone
    private let emphasis: EasyBadgeEmphasis
    private let icon: Image?

    public init(_ text: LocalizedStringKey, tone: EasyBadgeTone = .neutral, emphasis: EasyBadgeEmphasis = .subtle, icon: Image? = nil) {
        self.text = text
        self.tone = tone
        self.emphasis = emphasis
        self.icon = icon
    }

    /// Same tone → token mapping as the web and native Badge.
    public static func colors(tone: EasyBadgeTone, emphasis: EasyBadgeEmphasis) -> (background: Color, foreground: Color) {
        switch (tone, emphasis) {
        case (.neutral, .subtle): (EasyColor.backgroundNeutralSubtle, EasyColor.textDefault)
        case (.neutral, .bold): (EasyColor.backgroundNeutralBold, EasyColor.textOnNeutralBold)
        case (.brand, .subtle): (EasyColor.backgroundDefaultSelected, EasyColor.textBrandSelected)
        case (.brand, .bold): (EasyColor.backgroundBrand, EasyColor.textOnBrand)
        case (.info, .subtle): (EasyColor.backgroundInformationSubtle, EasyColor.textInfo)
        case (.info, .bold): (EasyColor.backgroundInformationBold, EasyColor.textOnInformationBold)
        case (.positive, .subtle): (EasyColor.backgroundPositiveSubtle, EasyColor.textPositive)
        case (.positive, .bold): (EasyColor.backgroundPositiveBold, EasyColor.textOnPositiveBold)
        case (.warning, .subtle): (EasyColor.backgroundWarningSubtle, EasyColor.textWarning)
        case (.warning, .bold): (EasyColor.backgroundWarningBold, EasyColor.textOnWarningBold)
        case (.negative, .subtle): (EasyColor.backgroundAlertSubtle, EasyColor.textNegative)
        case (.negative, .bold): (EasyColor.backgroundAlertBold, EasyColor.textOnAlertBold)
        }
    }

    public var body: some View {
        let colors = Self.colors(tone: tone, emphasis: emphasis)
        HStack(spacing: EasySpacing.xs) {
            if let icon {
                icon.imageScale(.small).accessibilityHidden(true)
            }
            Text(text)
        }
        .easyTextStyle(.caption)
        .fontWeight(.medium)
        .foregroundStyle(colors.foreground)
        .padding(.vertical, EasySpacing.xxs)
        .padding(.horizontal, EasySpacing.s)
        .background(Capsule().fill(colors.background))
        .accessibilityElement(children: .combine)
    }
}

#Preview("Badge · Light") {
    EasyBadgeGallery().padding()
}

#Preview("Badge · Dark") {
    EasyBadgeGallery().padding().background(EasyColor.backgroundBase).preferredColorScheme(.dark)
}

private struct EasyBadgeGallery: View {
    var body: some View {
        VStack(alignment: .leading, spacing: EasySpacing.m) {
            ForEach(EasyBadgeEmphasis.allCases, id: \.self) { emphasis in
                HStack(spacing: EasySpacing.s) {
                    ForEach(EasyBadgeTone.allCases, id: \.self) { tone in
                        EasyBadge(LocalizedStringKey(tone.rawValue), tone: tone, emphasis: emphasis)
                    }
                }
            }
            EasyBadge("Vegan", tone: .positive, icon: Image(systemName: "leaf"))
        }
    }
}
