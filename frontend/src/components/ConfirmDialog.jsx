import {Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle} from '@mui/material';

export default function ConfirmDialog({open, title, message, confirmLabel = 'Delete', pending, onConfirm, onClose}) {
  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} aria-labelledby="confirm-title">
      <DialogTitle id="confirm-title">{title}</DialogTitle>
      <DialogContent><DialogContentText>{message}</DialogContentText></DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>Cancel</Button>
        <Button color="error" variant="contained" onClick={onConfirm} disabled={pending}>{pending ? 'Deleting…' : confirmLabel}</Button>
      </DialogActions>
    </Dialog>
  );
}
