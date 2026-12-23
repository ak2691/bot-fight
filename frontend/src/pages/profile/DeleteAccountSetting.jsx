import { useRef, useState } from "react";
import { passwordError, userFacingAuthError } from "../../auth/validation";
import { useDialogFocus } from "../../components/useDialogFocus.js";

/** Quiet red button that opens a confirmation. Password accounts confirm with it; Google-only accounts type their username. */
export default function DeleteAccountSetting({ username, hasPassword, onDelete }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <>
            <button type="button" className="pf-link pf-link--danger" onClick={() => setIsOpen(true)}>Delete account</button>
            {isOpen && (
                <DeleteAccountDialog username={username} hasPassword={hasPassword} onDelete={onDelete} onClose={() => setIsOpen(false)} />
            )}
        </>
    );
}

function DeleteAccountDialog({ username, hasPassword, onDelete, onClose }) {
    const dialogRef = useRef(null);
    const inputRef = useRef(null);
    const [confirmation, setConfirmation] = useState("");
    const [error, setError] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const close = () => { if (!isDeleting) onClose(); };
    useDialogFocus(dialogRef, { initialFocusRef: inputRef, onClose: close, lockScroll: true });

    const handleSubmit = async (event) => {
        event.preventDefault();
        const validationError = hasPassword
            ? passwordError(confirmation)
            : confirmation.trim().toLowerCase() === username.toLowerCase() ? null : "Type your username exactly to confirm.";
        setError(validationError);
        if (validationError) {
            inputRef.current?.focus();
            return;
        }

        setIsDeleting(true);
        try {
            await onDelete(hasPassword ? { password: confirmation } : { username: confirmation.trim() });
        } catch (submissionError) {
            setError(userFacingAuthError(submissionError, "Your account could not be deleted. Try again."));
            setIsDeleting(false);
        }
    };

    return (
        <div className="pf-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
            <section ref={dialogRef} className="pf-dialog pf-dialog--confirm" role="dialog" aria-modal="true" aria-labelledby="delete-account-title" aria-describedby="delete-account-text" tabIndex={-1}>
                <header className="pf-dialog__header">
                    <h2 id="delete-account-title" className="pf-dialog__title">Delete your account?</h2>
                </header>
                <form onSubmit={handleSubmit} className="pf-dialog__body">
                    <p id="delete-account-text" className="pf-delete-text">
                        This erases your email, username, ratings and solved puzzles for good. Past matches stay in your
                        opponents’ history under a random name.
                    </p>
                    <label htmlFor="delete-account-confirm" className="pf-field">
                        <span>{hasPassword ? "Your password" : <>Type <strong>{username}</strong> to confirm</>}</span>
                        <input
                            ref={inputRef}
                            id="delete-account-confirm"
                            type={hasPassword ? "password" : "text"}
                            value={confirmation}
                            onChange={(event) => { setConfirmation(event.target.value); setError(null); }}
                            autoComplete={hasPassword ? "current-password" : "off"}
                            aria-invalid={Boolean(error)}
                            aria-describedby={error ? "delete-account-error" : undefined}
                            className="pf-input"
                        />
                    </label>
                    {error && <p id="delete-account-error" className="pf-message pf-message--error" role="alert">{error}</p>}
                    <div className="pf-form__actions">
                        <button type="submit" disabled={isDeleting} className="pf-btn pf-btn--danger">{isDeleting ? "Deleting..." : "Delete account"}</button>
                        <button type="button" onClick={close} disabled={isDeleting} className="pf-btn">Cancel</button>
                    </div>
                </form>
            </section>
        </div>
    );
}
