export const initialStore = () => {

  return {
    slug: "Ruben",
    contacts: [
    ]
  }
}

export default function storeReducer(store, action = {}) {
  switch (action.type) {
    case 'GET_CONTACTS':

      const { contacts } = action.payload

      return {
        ...store, contacts: contacts
      };

    default:
      throw Error('Unknown action.');
  }
}
