import { getCurrentUser } from '@/lib/auth/get-user';
import Image from 'next/image';
import React from 'react';

const page = async () => {

  const user = await getCurrentUser();

  return (
    <div>
      {
        user.user?.image &&

        <Image
          src={user.user?.image}
          alt={user.user.name.toUpperCase()}
          width={150}
          height={150}
        />
      }
    </div>
  );
};

export default page;