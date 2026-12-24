import { render, screen } from '@testing-library/react';

import { StorageList } from '../storage-list.component';

describe('StorageList', () => {
  it('RF-07: una ficha por cookie o dato guardado, con quién, para qué y cuánto dura', () => {
    render(<StorageList />);
    expect(screen.getByRole('heading', { level: 2, name: 'Qué se guarda en tu navegador' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    expect(screen.getAllByText('Duración')).toHaveLength(3);
    expect(screen.getByText('Cloudflare (almacenamiento local de challenges.cloudflare.com)')).toBeInTheDocument();
  });
});
