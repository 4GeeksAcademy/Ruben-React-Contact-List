import PropTypes from "prop-types";
import { Link } from "react-router-dom";

export function ContactCard({ contact, isDeleting, onDelete }) {
    return (
        <article className="card border-0 contact-card">
            <div className="card-body d-flex flex-column flex-md-row justify-content-between gap-4 align-items-md-center">
                <div className="d-flex gap-3 align-items-start">
                    <div className="contact-avatar" aria-hidden="true">
                        {contact.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <h2 className="h5 mb-2">{contact.name}</h2>
                        <p className="mb-1 text-muted">{contact.address}</p>
                        <p className="mb-1 text-muted">{contact.phone}</p>
                        <p className="mb-0 text-muted">{contact.email}</p>
                    </div>
                </div>

                <div className="d-flex gap-2">
                    <Link className="btn btn-outline-primary" to={`/edit/${contact.id}`}>
                        Edit
                    </Link>
                    <button
                        className="btn btn-outline-danger"
                        disabled={isDeleting}
                        onClick={() => onDelete(contact)}
                        type="button"
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </button>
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
        phone: PropTypes.string.isRequired
    }).isRequired,
    isDeleting: PropTypes.bool.isRequired,
    onDelete: PropTypes.func.isRequired
};
