import { useState } from 'react'
import { showToast } from 'src/components/Elements/Toast'
import { Button, ConfirmModal } from 'src/components/Elements'
import { useAuth } from 'src/features/auth'
import { useDeleteAccount } from 'src/features/auth/api/deleteAccount'
import { trackUserDelete } from 'src/lib/analytics'
import { SettingsField } from '../ui'

export const DeleteAccount = () => {
  const deleteAccountMutation = useDeleteAccount()
  const { user, logout } = useAuth()
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (!user) {
    return null
  }

  const onDeleteAccount = () => {
    deleteAccountMutation
      .mutateAsync({
        userId: user.id,
      })
      .then(() => {
        logout()
        trackUserDelete()
        showToast('帳號已刪除', {
          variant: 'success',
        })
      })
      .catch(() => {
        showToast('帳號刪除失敗', {
          variant: 'error',
        })
      })
  }

  return (
    <SettingsField
      title={
        <>
          刪除帳號
          <br />
          <span className="mt-3 block text-xs">刪除後無法復原，所有資料都會消失。</span>
        </>
      }>
      <ConfirmModal
        showModal={confirmDelete}
        title="確定要刪除帳號嗎？"
        description="刪除後無法復原，連續天數和設定都會消失。"
        onClose={() => setConfirmDelete(false)}
        onConfirm={onDeleteAccount}
      />

      <Button
        size="small"
        onClick={() => setConfirmDelete(true)}
        isLoading={deleteAccountMutation.isLoading}>
        刪除帳號
      </Button>
    </SettingsField>
  )
}
