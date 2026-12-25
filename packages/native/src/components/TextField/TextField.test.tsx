import { darkTheme, lightTheme } from '@easy-ui/tokens/native';
import { fireEvent, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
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
