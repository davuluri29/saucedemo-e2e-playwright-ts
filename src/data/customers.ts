/**
 * Customer details for the checkout form. The variants with an empty field
 * are used by the "required customer information" scenario (SC-CHK-02).
 */
export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const customers = {
  valid: { firstName: 'Test', lastName: 'User', postalCode: '12345' },
  noFirstName: { firstName: '', lastName: 'User', postalCode: '12345' },
  noLastName: { firstName: 'Test', lastName: '', postalCode: '12345' },
  noPostalCode: { firstName: 'Test', lastName: 'User', postalCode: '' },
} satisfies Record<string, Customer>;

export type CustomerKey = keyof typeof customers;
