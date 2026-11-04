import React from 'react';
import { useAppUser } from '../auth/UserContext';
import { Card, CardTitle, PageTitle } from '../ui/components/primitives';

/** The signed-in user, as the account menu's Profile shows it. */
const Profile: React.FC = () => {
  const { user } = useAppUser();
  return (
    <>
      <PageTitle>Profile</PageTitle>
      <Card>
        <CardTitle>{user?.name || user?.email}</CardTitle>
        <p>{user?.email}</p>
        <p>Role: {user?.role}</p>
      </Card>
    </>
  );
};

export default Profile;
