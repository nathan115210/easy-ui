import SwiftUI

/// Easy text field — visible label, hint, error, leading / trailing slots.
///
/// VoiceOver: the visible label is merged into the field (`accessibilityLabel`), hint and error are read as the
/// accessibility hint (the `aria-describedby` equivalent). Disable with `.disabled(_:)`.
public struct EasyTextField<Leading: View, Trailing: View>: View {
    private let label: String
    @Binding private var text: String
    private let prompt: String?
    private let hint: String?
    private let error: String?
    private let isRequired: Bool
    private let leading: Leading
    private let trailing: Trailing

    @FocusState private var isFocused: Bool
    @Environment(\.isEnabled) private var isEnabled

    public init(
        _ label: String,
        text: Binding<String>,
        prompt: String? = nil,
        hint: String? = nil,
        error: String? = nil,
        isRequired: Bool = false,
        @ViewBuilder leading: () -> Leading,
        @ViewBuilder trailing: () -> Trailing
    ) {
        self.label = label
        _text = text
        self.prompt = prompt
        self.hint = hint
        self.error = error
        self.isRequired = isRequired
        self.leading = leading()
        self.trailing = trailing()
    }

    private var borderColor: Color {
        if !isEnabled { return EasyColor.borderDefaultDisabled }
        if isFocused { return EasyColor.borderDefaultFocus }
        if error != nil { return EasyColor.borderNegative }
        return EasyColor.borderDefault
    }

    /// Hint + error, as read by VoiceOver after the label and value.
    var accessibilityHintText: String {
        [hint, error.map { "Error: \($0)" }].compactMap { $0 }.joined(separator: ". ")
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: EasySpacing.xs) {
            (Text(label) + Text(isRequired ? " *" : "").foregroundColor(EasyColor.textNegative))
                .easyTextStyle(.bodySmallStrong)
                .foregroundStyle(isEnabled ? EasyColor.textDefault : EasyColor.textDefaultDisabled)
                .accessibilityHidden(true)

            HStack(spacing: EasySpacing.s) {
                leading.foregroundStyle(isEnabled ? EasyColor.iconMedium : EasyColor.iconDefaultDisabled)
                TextField("", text: $text, prompt: prompt.map { Text($0).foregroundColor(EasyColor.textMedium) })
                    .focused($isFocused)
                    .easyTextStyle(.bodyMedium)
                    .foregroundStyle(isEnabled ? EasyColor.textDefault : EasyColor.textDefaultDisabled)
                    .accessibilityLabel(isRequired ? "\(label), required" : label)
                    .accessibilityHint(accessibilityHintText)
                trailing.foregroundStyle(isEnabled ? EasyColor.iconMedium : EasyColor.iconDefaultDisabled)
            }
            .padding(.horizontal, EasySpacing.m)
            .frame(minHeight: EasySizing.touchTarget)
            .background(
                RoundedRectangle(cornerRadius: EasyRadius.default)
                    .fill(isEnabled ? EasyColor.backgroundElevated : EasyColor.backgroundDefaultDisabled)
            )
            .overlay(
                RoundedRectangle(cornerRadius: EasyRadius.default)
                    .strokeBorder(borderColor, lineWidth: EasySizing.borderWidthDefault)
            )
            .easyFocusRing(isFocused, cornerRadius: EasyRadius.default)

            if let hint {
                Text(hint)
                    .easyTextStyle(.bodySmall)
                    .foregroundStyle(EasyColor.textMedium)
                    .accessibilityHidden(true)
            }
            if let error {
                Label {
                    Text(error)
                } icon: {
                    Image(systemName: "exclamationmark.circle.fill")
                }
                .easyTextStyle(.bodySmall)
                .foregroundStyle(EasyColor.textNegative)
                .accessibilityHidden(true)
            }
        }
        .frame(maxWidth: EasySizing.formMaxWidth, alignment: .leading)
    }
}

public extension EasyTextField where Leading == EmptyView, Trailing == EmptyView {
    init(
        _ label: String,
        text: Binding<String>,
        prompt: String? = nil,
        hint: String? = nil,
        error: String? = nil,
        isRequired: Bool = false
    ) {
        self.init(label, text: text, prompt: prompt, hint: hint, error: error, isRequired: isRequired,
                  leading: { EmptyView() }, trailing: { EmptyView() })
    }
}

#Preview("TextField · Light") {
    EasyTextFieldGallery().padding()
}

#Preview("TextField · Dark") {
    EasyTextFieldGallery().padding().background(EasyColor.backgroundBase).preferredColorScheme(.dark)
}

private struct EasyTextFieldGallery: View {
    @State private var address = ""
    @State private var email = "anna@"
    @State private var search = ""

    var body: some View {
        VStack(spacing: EasySpacing.l) {
            EasyTextField("Delivery address", text: $address, prompt: "Storgatan 1", hint: "Only used for delivery")
            EasyTextField("Email", text: $email, error: "Enter a valid email address", isRequired: true)
            EasyTextField("Search meals", text: $search) {
                Image(systemName: "magnifyingglass")
            } trailing: {
                Text("SEK")
            }
            EasyTextField("Disabled", text: .constant("Storgatan 1")).disabled(true)
        }
    }
}
