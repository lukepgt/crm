'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type AdminUser = {
  id: string
  name: string
  email: string
  restaurantId: string
  restaurantName: string | null
  createdAt: string
  lastLoginAt: string | null
  isSuspended: boolean
}

type AdminUsersTableProps = {
  users: AdminUser[]
}

export default function AdminUsersTable({ users }: AdminUsersTableProps) {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const formatDate = (value: string | null) => {
    if (!value) return 'Never'
    return new Date(value).toLocaleString()
  }

  const handleSuspend = async (userId: string, suspend: boolean) => {
    setLoadingId(userId)
    try {
      await fetch(`/api/admin/users/${userId}/${suspend ? 'suspend' : 'unsuspend'}`, {
        method: 'POST',
      })
      router.refresh()
    } finally {
      setLoadingId(null)
    }
  }

  const handleDelete = async (restaurantId: string, userName: string) => {
    const confirmed = window.confirm(
      `Delete ${userName}'s restaurant and all data? This cannot be undone.`
    )
    if (!confirmed) {
      return
    }

    setDeletingId(restaurantId)
    try {
      await fetch(`/api/admin/restaurants?id=${encodeURIComponent(restaurantId)}`, {
        method: 'DELETE',
      })
      router.refresh()
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Restaurant
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Last Login
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                  No users yet
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                    {user.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {user.restaurantName || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {formatDate(user.lastLoginAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                      user.isSuspended
                        ? 'bg-red-100 text-red-700 border-red-200'
                        : 'bg-green-100 text-green-700 border-green-200'
                    }`}
                    >
                      {user.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSuspend(user.id, !user.isSuspended)}
                        disabled={loadingId === user.id}
                        className="px-3 py-1 rounded-md text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                      >
                        {loadingId === user.id
                          ? 'Saving...'
                          : user.isSuspended
                            ? 'Unsuspend'
                            : 'Suspend'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(user.restaurantId, user.name)}
                        disabled={deletingId === user.restaurantId}
                        className="px-3 py-1 rounded-md text-xs font-semibold border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-60"
                      >
                        {deletingId === user.restaurantId ? 'Deleting...' : 'Delete Account'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
