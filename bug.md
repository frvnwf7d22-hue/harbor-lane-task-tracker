# Bug Log

| Date | Description | Status |
| --- | --- | --- |
| 2026-12-04 | After a storage write failure, re-rendered status controls could be enabled again. Controls now remain disabled when browser storage is unavailable. | Fixed |
| 2026-12-04 | The dashboard created each task's status cell but did not append it to the row. The status cell is now attached during rendering. | Fixed |
| 2026-12-04 | Custom validation messages could remain on fields after cancelling project creation or task editing. Clear the messages when those forms are cancelled or editing begins. | Fixed |
