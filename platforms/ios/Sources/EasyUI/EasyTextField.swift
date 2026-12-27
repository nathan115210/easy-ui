import SwiftUI

/// Easy text field — visible label, hint, error, leading / trailing slots.
///
/// VoiceOver: the visible label is merged into the field (`accessibilityLabel`); hint and error are read as the
/// accessibility hint (the `aria-describedby` equivalent) and stay reachable as text, because users can turn hints
/// off. An error that appears or changes is announced. The slots are not connected to the field, so also put a unit
/// in `label` or `hint`, e.g. "Maximum price (SEK)". Disable with `.disabled(_:)`.
public struct EasyTextField<Leading: View, Trailing: View>: View {
    private let label: String
    @Binding private var text: String
    private let prompt: String?
    private let hint: String?
    private let error: String?
    private let isRequired: Bool
    private let requiredLabel: String
    private let errorLabel: String
    private let leading: Leading
    private let trailing: Trailing

    @FocusState private var isFocused: Bool
    @Environment(\.isEnabled) private var isEnabled

    /// - Parameters:
    ///   - requiredLabel: Word that VoiceOver reads after the label of a required field. Translate it.
    ///   - errorLabel: Word that VoiceOver reads before the error. Translate it.
    public init(
        _ label: String,
        text: Binding<String>,
        prompt: String? = nil,
        hint: String? = nil,
        error: String? = nil,
        isRequired: Bool = false,
        requiredLabel: String = "required",
        errorLabel: String = "Error",
        @ViewBuilder leading: () -> Leading,
        @ViewBuilder trailing: () -> Trailing
    ) {
        self.label = label
        _text = text
        self.prompt = prompt
        self.hint = hint
        self.error = error
        self.isRequired = isRequired
        self.requiredLabel = requiredLabel
        self.errorLabel = errorLabel
        self.leading = leading()
        self.trailing = trailing()
    }

    /// The error color wins over focus: the focus ring already shows focus.
    private var borderColor: Color {
        if !isEnabled { return EasyColor.borderDefaultDisabled }
        if error != nil { return EasyColor.borderNegative }
        if isFocused { return EasyColor.borderDefaultFocus }
        return EasyColor.borderDefault
    }

    /// Hint + error, as read by VoiceOver after the label and value.
    var accessibilityHintText: String {
        [hint, error.map(spoken)].compactMap { $0 }.joined(separator: ". ")
    }

    var accessibilityLabelText: String {
        isRequired ? "\(label), \(requiredLabel)" : label
    }

    private func spoken(_ error: String) -> String {
        "\(errorLabel): \(error)"
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: EasySpacing.xs) {
            Text("\(Text(label))\(Text(verbatim: isRequired ? " *" : "").foregroundStyle(EasyColor.textNegative))")
                .easyTextStyle(.bodySmallStrong)
                .foregroundStyle(isEnabled ? EasyColor.textDefault : EasyColor.textDefaultDisabled)
                .accessibilityHidden(true)

            HStack(spacing: EasySpacing.s) {
                leading.foregroundStyle(isEnabled ? EasyColor.iconMedium : EasyColor.iconDefaultDisabled)
                TextField("", text: $text, prompt: prompt.map { Text($0).foregroundStyle(EasyColor.textMedium) })
                    .focused($isFocused)
                    .easyTextStyle(.bodyMedium)
                    .foregroundStyle(isEnabled ? EasyColor.textDefault : EasyColor.textDefaultDisabled)
                    .accessibilityLabel(accessibilityLabelText)
                    .accessibilityHint(accessibilityHintText)
                trailing.foregroundStyle(isEnabled ? EasyColor.iconMedium : EasyColor.iconDefaultDisabled)
            }
            .padding(.horizontal, EasySpacing.m)
            .frame(minHeight: EasySizing.touchTarget)
            // The field itself is one line of text high; the whole 44pt box must focus it.
            .contentShape(Rectangle())
            .onTapGesture { isFocused = true }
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
            }
            if let error {
                Label {
                    Text(error).accessibilityLabel(spoken(error))
                } icon: {
                    Image(systemName: "exclamationmark.circle.fill").accessibilityHidden(true)
                }
                .easyTextStyle(.bodySmall)
                .foregroundStyle(EasyColor.textNegative)
            }
        }
        .onChange(of: error) { _, error in
            if let error { AccessibilityNotification.Announcement(spoken(error)).post() }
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
        isRequired: Bool = false,
        requiredLabel: String = "required",
        errorLabel: String = "Error"
    ) {
        self.init(label, text: text, prompt: prompt, hint: hint, error: error, isRequired: isRequired,
                  requiredLabel: requiredLabel, errorLabel: errorLabel,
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
    @State private var price = ""

    var body: some View {
        VStack(spacing: EasySpacing.l) {
            EasyTextField("Delivery address", text: $address, prompt: "Storgatan 1", hint: "Only used for delivery")
            EasyTextField("Email", text: $email, error: email.hasSuffix("@") ? "Enter a valid email address" : nil, isRequired: true)
            EasyTextField("Maximum price (SEK)", text: $price) {
                Image(systemName: "magnifyingglass")
            } trailing: {
                Text("SEK")
            }
            EasyTextField("Disabled", text: .constant("Storgatan 1")).disabled(true)
        }
    }
}
