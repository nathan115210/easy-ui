import { darkTheme, lightTheme } from '@nathan115210/tokens/native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Text } from 'react-native';
import { renderWithTheme } from '../../test-utils';
import { TextField } from './TextField';

describe('TextField (native)', () => {
  it('labels the input', async () => {
    await renderWithTheme(<TextField label="Delivery address" />);
    expect(screen.getByLabelText('Delivery address')).toBeOnTheScreen();
  });

  it('includes hint and error in the accessibility hint', async () => {
    await renderWithTheme(<TextField label="Email" hint="For receipts" error="Invalid email" />);
    expect(screen.getByLabelText('Email')).toHaveProp(
      'accessibilityHint',
      'For receipts. Error: Invalid email',
    );
    expect(screen.getByText('Invalid email')).toHaveStyle({
      color: lightTheme.color.text.negative,
    });
  });

  it('announces required fields', async () => {
    await renderWithTheme(<TextField label="Name" required />);
    expect(screen.getByLabelText('Name, required')).toBeOnTheScreen();
  });

  it('translates the assistive words and respects a custom accessibilityLabel', async () => {
    const { rerender } = await render(
      <TextField
        label="Namn"
        required
        requiredLabel="obligatoriskt"
        error="Tomt"
        errorLabel="Fel"
      />,
    );
    expect(screen.getByLabelText('Namn, obligatoriskt')).toHaveProp(
      'accessibilityHint',
      'Fel: Tomt',
    );
    await rerender(<TextField label="Namn" required accessibilityLabel="Ditt namn" />);
    expect(screen.getByLabelText('Ditt namn')).toBeOnTheScreen();
  });

  it('announces an error that appears later, on both platforms', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    const { rerender, toJSON } = await render(<TextField label="Email" error="Required" />);
    expect(announce).not.toHaveBeenCalled();
    await rerender(<TextField label="Email" />);
    expect(JSON.stringify(toJSON())).toContain('"accessibilityLiveRegion":"polite"');
    await rerender(<TextField label="Email" error="Invalid email" />);
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith('Error: Invalid email');
    announce.mockRestore();
  });

  it('keeps the error border while focused', async () => {
    await renderWithTheme(<TextField label="Email" error="Invalid" testID="input" />);
    await fireEvent(screen.getByTestId('input'), 'focus');
    expect(screen.getByTestId('input').parent).toHaveStyle({
      borderColor: lightTheme.color.border.negative,
      outlineColor: lightTheme.color.border.defaultFocus,
    });
  });

  it('is not editable when disabled', async () => {
    await renderWithTheme(<TextField label="Name" disabled />);
    const input = screen.getByLabelText('Name');
    expect(input).toHaveProp('editable', false);
    expect(input).toBeDisabled();
  });

  it('calls onChangeText', async () => {
    const onChangeText = jest.fn();
    await renderWithTheme(<TextField label="Note" onChangeText={onChangeText} />);
    await fireEvent.changeText(screen.getByLabelText('Note'), 'Extra dill');
    expect(onChangeText).toHaveBeenCalledWith('Extra dill');
  });

  it('renders slots and dark tokens', async () => {
    await renderWithTheme(<TextField label="Price" leading={<Text>SEK</Text>} />, 'dark');
    expect(screen.getByText('SEK')).toBeOnTheScreen();
    expect(screen.getByText('Price', { includeHiddenElements: true })).toHaveStyle({
      color: darkTheme.color.text.default,
    });
  });
});
