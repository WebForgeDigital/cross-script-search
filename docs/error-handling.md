# Error handling

Public operations validate runtime input.

Applications should handle errors caused by:

- Invalid or duplicate document IDs.
- Missing or invalid document text.
- Updates to unknown document IDs.
- Invalid search configuration.
- Invalid result limits.
- Excessive text length.
- Invalid custom profile output.
- Reentrant operations.

Raw text is limited to 1024 UTF-16 code units.

Normalized representations are subject to additional length limits.

Error messages should not be treated as a stable machine-readable API.
