import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ContactForm from "../components/ContactForm";
import useGlobalReducer from "../hooks/useGlobalReducer";

const EMPTY_CONTACT = {
    address: "",
    email: "",
    name: "",
    phone: ""
};

export const AddContact = () => {
    const { actions, store } = useGlobalReducer();
    const { clearError, findContactById, saveContact } = actions;
    const navigate = useNavigate();
    const { contactID } = useParams();
    const [contactValues, setContactValues] = useState(EMPTY_CONTACT);
    const [isLoadingContact, setIsLoadingContact] = useState(Boolean(contactID));
    const [contactNotFound, setContactNotFound] = useState(false);

    const isEditMode = Boolean(contactID);
    useEffect(() => {
        const loadContact = async () => {
            clearError();

            if (!isEditMode) {
                setContactValues(EMPTY_CONTACT);
                setIsLoadingContact(false);
                setContactNotFound(false);
                return;
            }

            setIsLoadingContact(true);

            try {
                const selectedContact = await findContactById(contactID);
                if (!selectedContact) {
                    setContactNotFound(true);
                    setContactValues(EMPTY_CONTACT);
                } else {
                    setContactNotFound(false);
                    setContactValues({
                        address: selectedContact.address,
                        email: selectedContact.email,
                        name: selectedContact.name,
                        phone: selectedContact.phone
                    });
                }
            } catch {
                setContactNotFound(true);
            } finally {
                setIsLoadingContact(false);
            }
        };

        void loadContact();
    }, [clearError, contactID, findContactById, isEditMode]);

    const handleSubmit = async (formValues) => {
        const wasSaved = await saveContact(formValues, contactID);
        if (wasSaved) {
            navigate("/");
        }
    };

    if (isLoadingContact) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-3 mb-0 text-muted">Loading contact information...</p>
            </div>
        );
    }

    if (contactNotFound) {
        return (
            <div className="container py-5">
                <div className="form-shell text-center">
                    <h1 className="h3 mb-3">Contact not found</h1>
                    <p className="text-muted mb-4">
                        Reload the list and try editing this contact again.
                    </p>
                    <Link className="btn btn-outline-primary" to="/">
                        Back to contacts
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container py-5">
            <ContactForm
                cancelLabel="Back to contact list"
                initialValues={contactValues}
                isSubmitting={store.isSavingContact}
                onSubmit={handleSubmit}
                serverError={store.error}
                submitLabel={isEditMode ? "Update Contact" : "Create Contact"}
                title={isEditMode ? "Edit contact" : "Add a new contact"}
            />
        </div>
    );
};
