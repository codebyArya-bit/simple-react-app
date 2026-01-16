import { render, screen } from '@testing-library/react';

jest.mock('axios', () => ({
  create: () => ({
    interceptors: { request: { use: jest.fn() } },
    get: jest.fn(),
    post: jest.fn(),
  }),
}));

import App from './App';

test('renders login screen', () => {
  render(<App />);
  expect(screen.getByText(/simple login/i)).toBeInTheDocument();
});
