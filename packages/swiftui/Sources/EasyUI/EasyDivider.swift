import SwiftUI

public enum EasyDividerOrientation: String, CaseIterable, Sendable {
    case horizontal, vertical
}

public enum EasyDividerTone: String, CaseIterable, Sendable {
    case subtle, `default`
}

/// Easy divider. iOS has no separator accessibility trait, so dividers are always hidden from VoiceOver
/// (the platform idiom); `decorative` exists for API parity with web and native.
public struct EasyDivider: View {
    private let orientation: EasyDividerOrientation
    private let tone: EasyDividerTone

    public init(orientation: EasyDividerOrientation = .horizontal, tone: EasyDividerTone = .subtle, decorative: Bool = false) {
        self.orientation = orientation
        self.tone = tone
        _ = decorative
    }

    public static func color(for tone: EasyDividerTone) -> Color {
        tone == .subtle ? EasyColor.borderMedium : EasyColor.borderDefault
    }

    public var body: some View {
        Rectangle()
            .fill(Self.color(for: tone))
            .frame(
                width: orientation == .vertical ? EasySizing.borderWidthDefault : nil,
                height: orientation == .horizontal ? EasySizing.borderWidthDefault : nil
            )
            .frame(maxWidth: orientation == .horizontal ? .infinity : nil, maxHeight: orientation == .vertical ? .infinity : nil)
            .accessibilityHidden(true)
    }
}

#Preview("Divider · Light") {
    EasyDividerGallery().padding()
}

#Preview("Divider · Dark") {
    EasyDividerGallery().padding().background(EasyColor.backgroundBase).preferredColorScheme(.dark)
}

private struct EasyDividerGallery: View {
    var body: some View {
        VStack(alignment: .leading, spacing: EasySpacing.m) {
            Text("Subtotal")
            EasyDivider()
            Text("Total")
            EasyDivider(tone: .default)
            HStack(spacing: EasySpacing.m) {
                Text("Pickup")
                EasyDivider(orientation: .vertical)
                Text("Delivery")
            }
            .frame(height: 24)
        }
        .frame(maxWidth: 360)
    }
}
