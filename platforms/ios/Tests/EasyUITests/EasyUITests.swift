import SwiftUI
import Testing
@testable import EasyUI
import EasyUIIcons
import EasyUITokens
#if canImport(AppKit)
import AppKit
#endif

@Suite("Tokens")
struct TokenTests {
    @Test func spacingFollowsTheEightPointGrid() {
        #expect([EasySpacing.xxs, EasySpacing.xs, EasySpacing.s, EasySpacing.m, EasySpacing.l, EasySpacing.xl, EasySpacing.xxl, EasySpacing.xxxl, EasySpacing.xxxxl]
            == [2, 4, 8, 12, 16, 24, 32, 40, 48])
    }

    @Test func radiusAndSizing() {
        #expect(EasyRadius.default == 8)
        #expect(EasyRadius.pill == 999)
        #expect(EasySizing.touchTarget == 44)
        #expect(EasySizing.buttonMaxWidth == 343)
        #expect(EasySizing.formMaxWidth == 480)
        #expect(EasySizing.focusRingWidth == 2)
    }

    @Test func fifteenTextStyles() {
        #expect(EasyTextStyle.allCases.count == 15)
        #expect(EasyTextStyle.displayXLarge.token.size == 48)
        #expect(EasyTextStyle.displayXLarge.token.lineHeight == 56)
        #expect(EasyTextStyle.headingMedium.token.weight == .medium)
        #expect(EasyTextStyle.bodySmallLink.token.underline)
        #expect(EasyTextStyle.caption.token.relativeTo == .caption)
    }

    @Test func motionAndElevation() {
        #expect(EasyMotion.fast == 0.2)
        #expect(EasyMotion.slow == 0.6)
        #expect(EasyMotion.animation(EasyMotion.easeOut, duration: EasyMotion.fast, reduceMotion: true) == nil)
        #expect(EasyElevation.md.light.y == 4)
        #expect(EasyElevation.md.light.blur == 16)
        #expect(EasyElevation.xl.dark.color.alpha > EasyElevation.xl.light.color.alpha)
    }
}

#if canImport(AppKit)
/// Resolves a dynamic SwiftUI Color to sRGB hex under a given appearance.
@MainActor
func hex(_ color: Color, dark: Bool) -> String {
    let appearance = NSAppearance(named: dark ? .darkAqua : .aqua)!
    var result = ""
    appearance.performAsCurrentDrawingAppearance {
        let c = NSColor(color).usingColorSpace(.sRGB)!
        result = String(format: "#%02X%02X%02X", Int(round(c.redComponent * 255)), Int(round(c.greenComponent * 255)), Int(round(c.blueComponent * 255)))
    }
    return result
}

func luminance(_ hex: String) -> Double {
    let n = Int(hex.dropFirst(), radix: 16)!
    let channel = { (v: Int) -> Double in
        let s = Double(v) / 255
        return s <= 0.04045 ? s / 12.92 : pow((s + 0.055) / 1.055, 2.4)
    }
    return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}

func contrast(_ a: String, _ b: String) -> Double {
    let (l1, l2) = (luminance(a), luminance(b))
    return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)
}

@Suite("Dynamic colors")
@MainActor
struct ColorTests {
    @Test func semanticColorsResolvePerAppearance() {
        #expect(hex(EasyColor.backgroundBase, dark: false) == "#F6F8FA")
        #expect(hex(EasyColor.backgroundBase, dark: true) == "#0C1218")
        #expect(hex(EasyColor.backgroundBrand, dark: false) == "#005E9E")
        #expect(hex(EasyColor.backgroundBrand, dark: true) == "#64C2FF")
        #expect(hex(EasyColor.textOnBrand, dark: true) == "#041A2B")
        #expect(hex(EasyColor.backgroundInformationBold, dark: false) == "#00767A")
        #expect(hex(EasyColor.backgroundInformationBold, dark: true) == "#52D1D6")
    }

    @Test(arguments: [false, true])
    func destructivePressedChangesFillAndKeepsContrast(dark: Bool) {
        let c = EasyButtonStyle.colors(for: .destructive)
        #expect(hex(c.pressed, dark: dark) != hex(c.background, dark: dark))
        #expect(hex(c.pressed, dark: dark) == hex(EasyColor.backgroundAlertBoldHover, dark: dark))
        #expect(contrast(hex(c.foreground, dark: dark), hex(c.pressed, dark: dark)) >= 4.5)
    }

    @Test(arguments: [false, true])
    func primaryButtonMeetsWCAG(dark: Bool) {
        let colors = EasyButtonStyle.colors(for: .primary)
        #expect(contrast(hex(colors.foreground, dark: dark), hex(colors.background, dark: dark)) >= 4.5)
    }

    @Test(arguments: EasyBadgeTone.allCases)
    func badgesMeetWCAG(tone: EasyBadgeTone) {
        for emphasis in EasyBadgeEmphasis.allCases {
            for dark in [false, true] {
                let c = EasyBadge.colors(tone: tone, emphasis: emphasis)
                let ratio = contrast(hex(c.foreground, dark: dark), hex(c.background, dark: dark))
                #expect(ratio >= 4.5, "\(tone)/\(emphasis) dark=\(dark): \(ratio)")
            }
        }
    }

    @Test func focusRingMeetsNonTextContrast() {
        for dark in [false, true] {
            #expect(contrast(hex(EasyColor.borderDefaultFocus, dark: dark), hex(EasyColor.backgroundBase, dark: dark)) >= 3)
        }
    }
}
#endif

@Suite("Components")
@MainActor
struct ComponentTests {
    /// Renders a view off-screen to prove it lays out without crashing in both color schemes.
    func renders(_ view: some View) -> Bool {
        [ColorScheme.light, .dark].allSatisfy { scheme in
            let renderer = ImageRenderer(content: view.environment(\.colorScheme, scheme).frame(width: 360))
            return renderer.cgImage != nil
        }
    }

    @Test func buttonVariantsAndSizesRender() {
        for variant in EasyButtonVariant.allCases {
            for size in EasyButtonSize.allCases {
                #expect(renders(EasyButton("Order", variant: variant, size: size) {}))
            }
        }
        #expect(renders(EasyButton("Paying", isLoading: true) {}.disabled(true)))
    }

    func size(_ view: some View) throws -> CGSize {
        let image = try #require(ImageRenderer(content: view).cgImage)
        return CGSize(width: image.width, height: image.height)
    }

    @Test func buttonHugsShortLabelsAndWrapsLongOnes() throws {
        let short = try size(EasyButton("Pay") {})
        #expect(short.width < 100)
        #expect(short.height == EasySizing.touchTarget)
        #expect(try size(EasyButton("Pay", size: .large) {}).height == 52)

        let long = try size(EasyButton("Place order for pickup at Storgatan 1 at 12:30 · 353 kr") {})
        #expect(long.width <= EasySizing.buttonMaxWidth)
        #expect(long.height > EasySizing.touchTarget)

        #expect(try size(EasyButton("Pay", fullWidth: true) {}.frame(width: 400)).width == 400)
    }

    @Test func textFieldBuildsAccessibilityHint() {
        let field = EasyTextField("Email", text: .constant(""), hint: "For receipts", error: "Invalid")
        #expect(field.accessibilityHintText == "For receipts. Error: Invalid")
        #expect(renders(field))
    }

    @Test func textFieldAssistiveWordsCanBeTranslated() {
        let field = EasyTextField("Namn", text: .constant(""), error: "Tomt", isRequired: true,
                                  requiredLabel: "obligatoriskt", errorLabel: "Fel")
        #expect(field.accessibilityLabelText == "Namn, obligatoriskt")
        #expect(field.accessibilityHintText == "Fel: Tomt")
    }

    @Test func badgeCardDividerRender() {
        for tone in EasyBadgeTone.allCases {
            #expect(renders(EasyBadge("Label", tone: tone, emphasis: .bold)))
        }
        for surface in EasyCardSurface.allCases {
            #expect(renders(EasyCard(surface: surface) { Text("Card") }))
        }
        #expect(renders(EasyCard(action: {}) { Text("Card") }))
        #expect(renders(EasyCard(action: {}) { Text("Card") }.disabled(true)))
        #expect(renders(EasyDivider(orientation: .vertical, tone: .default).frame(height: 24)))
    }

    @Test func dividerTonesMapToBorderTokens() {
        #expect(EasyDivider.color(for: .subtle) == EasyColor.borderMedium)
        #expect(EasyDivider.color(for: .default) == EasyColor.borderDefault)
    }
}

@Suite("Icons")
struct IconTests {
    @Test func everyIconHasGeometryInsideItsFrame() {
        #expect(EasyIcon.allCases.count == 6)
        let rect = CGRect(x: 0, y: 0, width: 24, height: 24)
        for icon in EasyIcon.allCases {
            let bounds = EasyIconShape(icon).path(in: rect).boundingRect
            #expect(!bounds.isEmpty, "\(icon) has no path")
            #expect(rect.insetBy(dx: -0.01, dy: -0.01).contains(bounds), "\(icon) draws outside its frame")
        }
    }
}
