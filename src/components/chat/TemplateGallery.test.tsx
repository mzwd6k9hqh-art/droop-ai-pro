import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TemplateGallery } from './TemplateGallery';
afterEach(cleanup);
describe('preview before applying', () => {
  it('does not apply a design on preview; applies only the chosen design after confirmation', async () => {
    const apply = vi.fn();
    render(<TemplateGallery open onOpenChange={() => {}} config={{ storeName: 'North' }} onApply={apply} />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Preview design' })[1]);
    expect(apply).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Apply this design' })); });
    expect(apply).toHaveBeenCalledTimes(1);
    expect(apply.mock.calls[0][0]).toMatchObject({ storeName: 'North', designStyle: 'luxury', heroLayout: 'spotlight', fontFamily: 'Georgia' });
  });
});