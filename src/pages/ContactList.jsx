import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ContactCard } from "../components/ContactCard";
import useGlobalReducer from "../hooks/useGlobalReducer";

export function ContactList() {
    const { actions, store } = useGlobalReducer();
    const { deleteContact, loadContacts } = actions;

    useEffect(() => {
        void loadContacts();
    }, [loadContacts]);

    const handleDelete = async (contact) => {
        const wantsToDelete = window.confirm(
            `Are you sure you want to delete ${contact.name}?`
        );

        if (!wantsToDelete) return;

        await deleteContact(contact.id);
    };

    return (
        <div className="container py-5">
            <section className="contacts-shell">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                    <div>
                        <p className="text-uppercase text-primary fw-bold small mb-1">
                            Contact list review
                        </p>
                        <h1 className="h2 mb-0">Ruben&apos;s contact list</h1>
                    </div>

                    <Link className="btn btn-primary px-4" to="/add">
                        Add contact
                    </Link>
                </div>

                {store.error && (
                    <div className="alert alert-danger d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                        <span>{store.error}</span>
                        <button
                            className="btn btn-outline-danger btn-sm"
                            disabled={store.isLoadingContacts}
                            onClick={() => void loadContacts()}
                            type="button"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {store.isLoadingContacts && (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status"></div>
                        <p className="mt-3 mb-0 text-muted">Loading contacts...</p>
                    </div>
                )}

                {!store.isLoadingContacts && store.contacts.length === 0 && (
                    <div className="empty-state text-center p-5">
                        <h2 className="h4 mb-2">No contacts yet</h2>
                        <p className="mb-0 text-muted">
                            Add your first contact to start using the agenda.
                        </p>
                    </div>
                )}

                {!store.isLoadingContacts && store.contacts.length > 0 && (
                    <div className="d-flex flex-column gap-3">
                        {store.contacts.map((contact) => (
                            <ContactCard
                                contact={contact}
                                isDeleting={store.deletingContactId === contact.id}
                                key={contact.id}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
