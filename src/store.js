import { AGENDA_ENDPOINT, AGENDA_SLUG, CONTACTS_ENDPOINT } from "./config";

const JSON_HEADERS = {
  "Content-Type": "application/json",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ACTION_TYPES = Object.freeze({
  setContactsLoading: "set_contacts_loading",
  loadContactsSuccess: "load_contacts_success",
  setSavingContact: "set_saving_contact",
  setDeletingContact: "set_deleting_contact",
  requestFailure: "request_failure",
  clearError: "clear_error",
});

export const createEmptyContact = () => ({
  name: "",
  email: "",
  phone: "",
  address: "",
});

export const normalizeContact = (contactData = {}) => ({
  id: contactData.id ? Number(contactData.id) : undefined,
  name: (contactData.full_name ?? contactData.name ?? "").trim(),
  email: (contactData.email ?? "").trim(),
  phone: (contactData.phone ?? "").trim(),
  address: (contactData.address ?? "").trim(),
});

export const getContactById = (contacts, contactId) =>
  contacts.find((contact) => contact.id === contactId);

export const validateContactData = (contactData = {}) => {
  const normalizedContact = normalizeContact(contactData);
  const validationErrors = {};

  if (!normalizedContact.name) {
    validationErrors.name = "Name is required";
  }

  if (!normalizedContact.email) {
    validationErrors.email = "Email is required";
  } else if (!EMAIL_PATTERN.test(normalizedContact.email)) {
    validationErrors.email = "Email is invalid";
  }

  if (!normalizedContact.phone) {
    validationErrors.phone = "Phone is required";
  }

  if (!normalizedContact.address) {
    validationErrors.address = "Address is required";
  }

  return validationErrors;
};

const buildContactPayload = (contactData) => {
  const normalizedContact = normalizeContact(contactData);

  return {
    name: normalizedContact.name,
    email: normalizedContact.email,
    phone: normalizedContact.phone,
    address: normalizedContact.address,
    agenda_slug: AGENDA_SLUG,
  };
};

const sortContactsByName = (contacts) =>
  [...contacts].sort((currentContact, nextContact) =>
    currentContact.name.localeCompare(nextContact.name),
  );

const getApiErrorMessage = async (response, fallbackMessage) => {
  try {
    const contentType = response.headers.get("content-type") ?? "";

    if (contentType.includes("application/json")) {
      const payload = await response.json();
      return payload?.msg || payload?.message || fallbackMessage;
    }

    const textPayload = await response.text();
    return textPayload || fallbackMessage;
  } catch {
    return fallbackMessage;
  }
};

export const ensureAgendaExists = async () => {
  const response = await fetch(AGENDA_ENDPOINT, {
    method: "POST",
    headers: JSON_HEADERS,
  });

  if (!response.ok && ![400, 409].includes(response.status)) {
    throw new Error(
      await getApiErrorMessage(
        response,
        "Unable to initialize the contacts agenda.",
      ),
    );
  }
};

const parseContactsResponse = async (response) => {
  if (!response.ok) {
    throw new Error(
      await getApiErrorMessage(response, "Unable to load the contacts list."),
    );
  }

  const payload = await response.json();
  const contacts = Array.isArray(payload?.contacts) ? payload.contacts : [];

  return sortContactsByName(contacts.map(normalizeContact));
};

export const fetchContactsFromApi = async () => {
  const response = await fetch(CONTACTS_ENDPOINT);

  if (response.status === 404) {
    await ensureAgendaExists();

    const retryResponse = await fetch(CONTACTS_ENDPOINT);
    return parseContactsResponse(retryResponse);
  }

  return parseContactsResponse(response);
};

export const createContactInApi = async (contactData) => {
  await ensureAgendaExists();

  const response = await fetch(CONTACTS_ENDPOINT, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(buildContactPayload(contactData)),
  });

  if (!response.ok) {
    throw new Error(
      await getApiErrorMessage(response, "Unable to create the contact."),
    );
  }
};

export const updateContactInApi = async (contactId, contactData) => {
  await ensureAgendaExists();

  const response = await fetch(`${CONTACTS_ENDPOINT}/${contactId}`, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify(buildContactPayload(contactData)),
  });

  if (!response.ok) {
    throw new Error(
      await getApiErrorMessage(response, "Unable to update the contact."),
    );
  }
};

export const deleteContactInApi = async (contactId) => {
  const response = await fetch(`${CONTACTS_ENDPOINT}/${contactId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(
      await getApiErrorMessage(response, "Unable to delete the contact."),
    );
  }
};

export const setContactsLoadingAction = () => ({
  type: ACTION_TYPES.setContactsLoading,
});

export const loadContactsSuccessAction = (contacts) => ({
  type: ACTION_TYPES.loadContactsSuccess,
  payload: contacts,
});

export const setSavingContactAction = () => ({
  type: ACTION_TYPES.setSavingContact,
});

export const setDeletingContactAction = (contactId) => ({
  type: ACTION_TYPES.setDeletingContact,
  payload: contactId,
});

export const requestFailureAction = (message) => ({
  type: ACTION_TYPES.requestFailure,
  payload: message,
});

export const clearErrorAction = () => ({
  type: ACTION_TYPES.clearError,
});

export const initialStore = () => ({
  slug: AGENDA_SLUG,
  contacts: [],
  isLoadingContacts: false,
  isSavingContact: false,
  deletingContactId: null,
  hasLoadedContacts: false,
  error: null,
});

const getFirstValidationError = (validationErrors) =>
  Object.values(validationErrors)[0] || "Please review the form fields.";

const syncContacts = async (dispatch) => {
  const contacts = await fetchContactsFromApi();
  dispatch(loadContactsSuccessAction(contacts));
  return contacts;
};

export const loadContacts = async (dispatch) => {
  dispatch(setContactsLoadingAction());

  try {
    await syncContacts(dispatch);
    return true;
  } catch (error) {
    dispatch(
      requestFailureAction(
        error instanceof Error ? error.message : "Unable to load contacts.",
      ),
    );
    return false;
  }
};

export const addContact = async (dispatch, contactData) => {
  const validationErrors = validateContactData(contactData);
  if (Object.keys(validationErrors).length > 0) {
    dispatch(requestFailureAction(getFirstValidationError(validationErrors)));
    return false;
  }

  dispatch(setSavingContactAction());

  try {
    await createContactInApi(contactData);
    await syncContacts(dispatch);
    return true;
  } catch (error) {
    dispatch(
      requestFailureAction(
        error instanceof Error
          ? error.message
          : "Unable to create the contact.",
      ),
    );
    return false;
  }
};

export const updateContact = async (dispatch, contactId, contactData) => {
  const validationErrors = validateContactData(contactData);
  if (Object.keys(validationErrors).length > 0) {
    dispatch(requestFailureAction(getFirstValidationError(validationErrors)));
    return false;
  }

  dispatch(setSavingContactAction());

  try {
    await updateContactInApi(contactId, contactData);
    await syncContacts(dispatch);
    return true;
  } catch (error) {
    dispatch(
      requestFailureAction(
        error instanceof Error
          ? error.message
          : "Unable to update the contact.",
      ),
    );
    return false;
  }
};

export const deleteContact = async (dispatch, contactId) => {
  dispatch(setDeletingContactAction(contactId));

  try {
    await deleteContactInApi(contactId);
    await syncContacts(dispatch);
    return true;
  } catch (error) {
    dispatch(
      requestFailureAction(
        error instanceof Error
          ? error.message
          : "Unable to delete the contact.",
      ),
    );
    return false;
  }
};

export default function storeReducer(store, action = {}) {
  switch (action.type) {
    case ACTION_TYPES.setContactsLoading:
      return {
        ...store,
        isLoadingContacts: true,
        error: null,
      };

    case ACTION_TYPES.loadContactsSuccess:
      return {
        ...store,
        contacts: action.payload,
        isLoadingContacts: false,
        isSavingContact: false,
        deletingContactId: null,
        hasLoadedContacts: true,
        error: null,
      };

    case ACTION_TYPES.setSavingContact:
      return {
        ...store,
        isSavingContact: true,
        deletingContactId: null,
        error: null,
      };

    case ACTION_TYPES.setDeletingContact:
      return {
        ...store,
        isSavingContact: true,
        deletingContactId: Number(action.payload),
        error: null,
      };

    case ACTION_TYPES.requestFailure:
      return {
        ...store,
        isLoadingContacts: false,
        isSavingContact: false,
        deletingContactId: null,
        error: action.payload,
      };

    case ACTION_TYPES.clearError:
      return {
        ...store,
        error: null,
      };

    default:
      throw new Error("Unknown action.");
  }
}
