import "./modalDialogContainer.css";
export default function ModalDialogContainer({className, children})
{
	return (<div className="modal-dialog__container">
			{children}
		</div>);
}
