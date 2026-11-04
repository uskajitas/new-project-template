import React, { useEffect, useState } from 'react';
import { api } from '../api';
import type { AppUser, Role } from '../auth/UserContext';
import { FilterBar, matches } from '@skin/master_detail/FilterBar';
import { Table, TableWrap } from '@skin/master_detail/Table';
import { timeAgo } from '../ui/time/time';
import { Button } from '@skin/components/button';
import { confirmDialog } from '@skin/components/confirm';
import { Dropdown } from '@skin/components/dropdown';
import { Field, Input } from '@skin/components/field';
import { Modal } from '@skin/components/modal';
import { Badge, ErrorLine, PageSub, PageTitle } from '@skin/components/primitives';

// Who may sign in, and as what: a master list in the look's own components.

const ROLES: { value: Role; label: string }[] = [
  { value: 'admin', label: 'admin' },
  { value: 'pro', label: 'pro' },
  { value: 'guest', label: 'guest' },
];
const ROLE_COLOUR: Record<Role, string> = { admin: '#f472b6', pro: '#22d3ee', guest: '#9aa3b8' };

const Users: React.FC = () => {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('guest');
  const [error, setError] = useState('');

  const load = () =>
    api
      .get<AppUser[]>('/api/users')
      .then(setUsers)
      .catch((cause) => setError((cause as Error).message));
  useEffect(() => {
    load();
  }, []);

  const run = async (fn: () => Promise<unknown>) => {
    setError('');
    try {
      await fn();
      await load();
    } catch (cause) {
      setError((cause as Error).message);
    }
  };
  const setUserRole = (address: string, next: Role) =>
    run(() => api.put(`/api/users/${encodeURIComponent(address)}`, { role: next }));
  const addUser = () =>
    run(async () => {
      await api.post('/api/users', { email: email.trim().toLowerCase(), role });
      setEmail('');
      setRole('guest');
      setAdding(false);
    });
  const removeUser = async (address: string) => {
    if (await confirmDialog({ title: `Remove ${address}?`, ok: 'Remove', danger: true }))
      run(() => api.del(`/api/users/${encodeURIComponent(address)}`));
  };

  const shown = users.filter((user) => matches(query, user.email, user.name, user.role));
  return (
    <>
      <PageTitle>Users</PageTitle>
      {error && <ErrorLine>{error}</ErrorLine>}
      <FilterBar entity="user" query={query} onQuery={setQuery} onAdd={() => setAdding(true)} />
      <TableWrap>
        <Table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Name</th>
              <th>Role</th>
              <th>Last sign-in</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {shown.map((user) => (
              <tr key={user.email}>
                <td className="mono">{user.email}</td>
                <td>{user.name || <span style={{ color: 'var(--c-textDim)' }}>—</span>}</td>
                <td>
                  <Dropdown
                    variant="compact"
                    value={user.role}
                    accent={ROLE_COLOUR[user.role]}
                    onChange={(next) => setUserRole(user.email, next as Role)}
                    options={ROLES}
                  />
                </td>
                <td
                  className="dim"
                  data-tip={user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : ''}
                >
                  {user.lastLoginAt ? timeAgo(user.lastLoginAt) : '—'}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <Button $small $variant="danger" onClick={() => removeUser(user.email)}>
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
            {!shown.length && (
              <tr>
                <td colSpan={5} className="dim">
                  {users.length ? 'No user matches the search.' : 'No users yet.'}
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </TableWrap>
      <PageSub style={{ marginTop: 10 }}>
        <Badge $tone="info">{users.length}</Badge> users
      </PageSub>
      <Modal open={adding} onClose={() => setAdding(false)} title="Add user">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (email.trim()) addUser();
          }}
          style={{ display: 'grid', gap: 14 }}
        >
          <Field label="Email">
            <Input
              autoFocus
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="Role">
            <Dropdown
              variant="block"
              fullWidth
              value={role}
              onChange={(next) => setRole(next as Role)}
              options={ROLES}
            />
          </Field>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button type="button" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button type="submit" $variant="primary" disabled={!email.trim()}>
              Add user
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default Users;
