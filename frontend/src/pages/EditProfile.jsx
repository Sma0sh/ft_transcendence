import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import AppLayout from '../components/layout/app/App_layout';
import { validateName, validateFileSize, validateFileType, LIMITS } from '../utils/validation'
import LinkButton from "../components/layout/btn/Button_Link"
import Button from "../components/layout/btn/Button"
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'

function EditProfile({ user, setUser, onLogout }) {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
  })

  const [removeImage, setRemoveImage] = useState(false)
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name,
        last_name: user.last_name,
      })
      setPreview(user.profile_picture)
    }
  }, [user])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleRemoveImage = () => {
    setImage(null)
    setPreview(null)
    setRemoveImage(true)
    setErrors(prev => ({
      ...prev,
      profile_picture: undefined
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setRemoveImage(false)
    const newErrors = {}
    const sizeErr = validateFileSize(file, LIMITS.PROFILE_PICTURE_MAX_MB)
    const typeErr = validateFileType(file)

    if (sizeErr || typeErr) {
      newErrors.profile_picture = []
      if (sizeErr) newErrors.profile_picture.push(sizeErr)
      if (typeErr) newErrors.profile_picture.push(typeErr)
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(prev => ({
        ...prev,
        ...newErrors
      }))
      e.target.value = ''
      setImage(null)
      setPreview(user?.profile_picture ?? null)
      return
    }
    setErrors(prev => ({
      ...prev,
      profile_picture: undefined
    }))
    setRemoveImage(false)
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErrors({})

    const validationErrors = {}
    const fnErr = validateName(formData.first_name, 'First name', LIMITS.FIRST_NAME_MAX)
    if (fnErr) validationErrors.first_name = [fnErr]
    const lnErr = validateName(formData.last_name, 'Last name', LIMITS.LAST_NAME_MAX)
    if (lnErr) validationErrors.last_name = [lnErr]
    if (image) {
      const sizeErr = validateFileSize(image, LIMITS.PROFILE_PICTURE_MAX_MB)
      if (sizeErr) validationErrors.profile_picture = [sizeErr]
      const typeErr = validateFileType(image)
      if (typeErr) validationErrors.profile_picture = [typeErr]
    }
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('authToken')

      const body = new FormData()
      body.append('first_name', formData.first_name)
      body.append('last_name', formData.last_name)

      if (image) {
        body.append('profile_picture', image)
      }

      if (removeImage) {
        body.append('remove_profile_picture', 'true')
      }

      const response = await fetch(`/api/users/${user.id}/`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body
      })

      if (response.status === 413) {
        setErrors({
          profile_picture: [
            `Image size must be under ${LIMITS.PROFILE_PICTURE_MAX_MB}MB`
          ]
        })
        return
      }
      const data = await response.json()

      if (response.ok) {
        localStorage.setItem('user', JSON.stringify(data))
        setUser(data)
        setPreview(data.profile_picture ? data.profile_picture + "?t=" + Date.now() : null)
        navigate('/profile')
      } else {
        setErrors(data)
      }
    } catch {
      setErrors({ general: ["Failed to update profile"] })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppLayout user={user} onLogout={onLogout}>
      <div className="flex flex-col gap-8 max-w-auto">
        <form id="edit-profile-form" onSubmit={handleSubmit} encType="multipart/form-data" className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-slate-100">Edit Profile</h1>
            <div className="flex gap-3">
              <Button type="submit" form="edit-profile-form" variant="submit" disabled={loading} className="w-24">{loading ? 'Saving...' : 'Save'}</Button>
              <LinkButton href="/profile" variant="outline" className="w-24 text-center">Cancel</LinkButton>
            </div>
          </div>

          {errors.general && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
              {Array.isArray(errors.general) ? errors.general.join('. ') : errors.general}
            </div>
          )}

          <div className="flex flex-col items-center gap-2">
            <div className="relative group">
              <img
                src={preview || "https://static.vecteezy.com/system/resources/thumbnails/003/337/584/small/default-avatar-photo-placeholder-profile-icon-vector.jpg"}
                alt="Profile"
                className={`w-24 h-24 rounded-full object-cover border-2 ${errors.profile_picture ? 'border-red-500/60' : 'border-slate-700'}`}
              />
              <label className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                <span className="text-white text-sm">Change</span>
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
            {preview && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="text-sm text-slate-500 hover:text-red-400 transition-colors"
              >
                Remove photo
              </button>
            )}
            <FieldError errors={errors} field="profile_picture" />
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                First Name
              </label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
                className={`bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-slate-500 transition-colors ${inputErrorClass(errors, 'first_name')}`}
              />
              <FieldError errors={errors} field="first_name" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                Last Name
              </label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
                className={`bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-slate-500 transition-colors ${inputErrorClass(errors, 'last_name')}`}
              />
              <FieldError errors={errors} field="last_name" />
            </div>
          </div>


        </form>
      </div>
    </AppLayout>
  )
}

export default EditProfile