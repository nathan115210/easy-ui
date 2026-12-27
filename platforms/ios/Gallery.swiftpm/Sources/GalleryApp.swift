import EasyUI
import SwiftUI

@main
struct GalleryApp: App {
    @State private var isDark = false

    var body: some Scene {
        WindowGroup {
            NavigationStack {
                ScrollView {
                    VStack(alignment: .leading, spacing: EasySpacing.xl) {
                        ButtonSection()
                        BadgeSection()
                        CardSection()
                        TextFieldSection()
                        DividerSection()
                    }
                    .padding(EasySpacing.l)
                }
                .background(EasyColor.backgroundBase)
                .navigationTitle("EasyUI")
                .toolbar { Toggle("Dark", isOn: $isDark) }
            }
            .preferredColorScheme(isDark ? .dark : .light)
        }
    }
}

private struct GallerySection<Content: View>: View {
    let title: String
    @ViewBuilder let content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: EasySpacing.m) {
            Text(title)
                .easyTextStyle(.headingSmall)
                .foregroundStyle(EasyColor.textDefault)
                .accessibilityAddTraits(.isHeader)
            content
        }
    }
}

private struct ButtonSection: View {
    var body: some View {
        GallerySection(title: "Button") {
            ForEach(EasyButtonVariant.allCases, id: \.self) { variant in
                HStack(spacing: EasySpacing.m) {
                    EasyButton(LocalizedStringKey(variant.rawValue), variant: variant) {}
                    EasyButton("disabled", variant: variant) {}.disabled(true)
                }
            }
            HStack(spacing: EasySpacing.m) {
                ForEach(EasyButtonSize.allCases, id: \.self) { size in
                    EasyButton(LocalizedStringKey(size.rawValue), size: size) {}
                }
            }
            EasyButton("Add meal", leadingIcon: Image(systemName: "plus"), trailingIcon: Image(systemName: "arrow.right")) {}
            EasyButton("Placing order", isLoading: true) {}
            EasyButton("Checkout · 249 kr", fullWidth: true) {}
            EasyButton("Place order for pickup at Storgatan 1 at 12:30 · 353 kr") {}
        }
    }
}

private struct BadgeSection: View {
    var body: some View {
        GallerySection(title: "Badge") {
            ForEach(EasyBadgeEmphasis.allCases, id: \.self) { emphasis in
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: EasySpacing.s) {
                        ForEach(EasyBadgeTone.allCases, id: \.self) { tone in
                            EasyBadge(LocalizedStringKey(tone.rawValue), tone: tone, emphasis: emphasis)
                        }
                    }
                }
            }
            EasyBadge("Vegan", tone: .positive, icon: Image(systemName: "leaf"))
        }
    }
}

private struct CardSection: View {
    var body: some View {
        GallerySection(title: "Card") {
            ForEach(EasyCardSurface.allCases, id: \.self) { surface in
                EasyCard(surface: surface) { label("surface: \(surface.rawValue)") }
            }
            EasyCard(action: {}) { label("interactive") }
            EasyCard(action: {}) { Text("interactive, disabled").easyTextStyle(.bodyMedium) }
                .disabled(true)
            ForEach(EasyCardPadding.allCases, id: \.self) { padding in
                EasyCard(padding: padding) { label("padding: \(padding.rawValue)") }
            }
        }
    }

    private func label(_ text: String) -> some View {
        Text(text).easyTextStyle(.bodyMedium).foregroundStyle(EasyColor.textDefault)
    }
}

private struct TextFieldSection: View {
    @State private var address = ""
    @State private var email = "anna@"
    @State private var price = ""

    var body: some View {
        GallerySection(title: "TextField") {
            EasyTextField("Delivery address", text: $address, prompt: "Storgatan 1", hint: "Only used for delivery")
            EasyTextField("Email", text: $email, error: email.hasSuffix("@") ? "Enter a valid email address" : nil, isRequired: true)
            EasyTextField("Maximum price (SEK)", text: $price, prompt: "150") {
                Image(systemName: "magnifyingglass")
            } trailing: {
                Text("SEK")
            }
            EasyTextField("Disabled", text: .constant("Storgatan 1")).disabled(true)
        }
    }
}

private struct DividerSection: View {
    var body: some View {
        GallerySection(title: "Divider") {
            ForEach(EasyDividerTone.allCases, id: \.self) { tone in
                Text(tone.rawValue).easyTextStyle(.bodyMedium)
                EasyDivider(tone: tone)
            }
            HStack(spacing: EasySpacing.m) {
                Text("Pickup")
                EasyDivider(orientation: .vertical)
                Text("Delivery")
            }
            .easyTextStyle(.bodyMedium)
            .frame(height: EasySpacing.xl)
        }
        .foregroundStyle(EasyColor.textDefault)
    }
}
