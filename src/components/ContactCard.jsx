import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import useGlobalReducer from "../hooks/useGlobalReducer";
import { deleteContact } from "../store";

const getAvatarUrl = (contactName) =>
    `https://ui-avatars.com/api/?name=${encodeURIComponent(contactName)}&size=120&background=0D6EFD&color=ffffff`;

export default function ContactCard({ contact }) {
    const { store, dispatch } = useGlobalReducer();
    const { deletingContactId, isLoadingContacts, isSavingContact } = store;

    const isBusy = isLoadingContacts || isSavingContact;
    const isDeletingThisContact = deletingContactId === contact.id;

    const handleDelete = async () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${contact.name}?`,
        );

        if (!confirmed) {
            return;
        }

        await deleteContact(dispatch, contact.id);
    };

    return (
        <article className="contact-card list-group-item border-0 shadow-sm rounded-4 p-3">
            <div className="row align-items-center g-3">
                <div className="col-sm-auto text-center">
                    <img
                        src={getAvatarUrl(contact.name)}
                        alt={contact.name}
                        className="contact-avatar rounded-circle"
                    />
                </div>

                <div className="col">
                    <h2 className="h5 mb-2">{contact.name}</h2>
                    <p className="mb-1 text-muted">
                        <i className="fas fa-map-marker-alt me-2"></i>
                        {contact.address}
                    </p>
                    <p className="mb-1">
                        <i className="fas fa-phone me-2 text-primary"></i>
                        {contact.phone}
                    </p>
                    <p className="mb-0">
                        <i className="fas fa-envelope me-2 text-primary"></i>
                        {contact.email}
                    </p>
                </div>

                <div className="col-sm-auto">
                    <div className="d-flex gap-2 justify-content-sm-end">
                        <Link
                            to={`/edit/${contact.id}`}
                            className="btn btn-outline-primary btn-sm"
                            aria-label={`Edit ${contact.name}`}
                        >
                            <i className="fas fa-pencil-alt"></i>
                        </Link>
                        <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={handleDelete}
                            disabled={isBusy}
                            aria-label={`Delete ${contact.name}`}
                        >
                            {isDeletingThisContact ? "Deleting..." : <i className="fas fa-trash"></i>}
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}

ContactCard.propTypes = {
    contact: PropTypes.shape({
        address: PropTypes.string.isRequired,
        email: PropTypes.string.isRequired,
        id: PropTypes.number.isRequired,
        name: PropTypes.string.isRequired,
        phone: PropTypes.string.isRequired,
    }).isRequired,
};
