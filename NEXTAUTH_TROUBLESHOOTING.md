# NextAuth Session Troubleshooting

If you're getting redirected to login after logging in, check these common issues:

## 1. Verify Environment Variables in Netlify

Go to **Netlify Dashboard → Site Settings → Environment Variables** and verify:

- ✅ `NEXTAUTH_SECRET` - Must be set (generate with `openssl rand -base64 32`)
- ✅ `NEXTAUTH_URL` - Must match your production URL exactly
  - Example: `https://your-site.netlify.app`
  - **No trailing slash**
  - **Must use https://**

## 2. Check NEXTAUTH_URL Format

The `NEXTAUTH_URL` must be:
- ✅ Exact match of your site URL
- ✅ Include `https://`
- ✅ No trailing slash
- ❌ NOT `https://your-site.netlify.app/` (trailing slash is wrong)

## 3. Verify Cookie Settings

NextAuth automatically handles cookies, but in production they need to be secure. The current configuration should work, but verify:

- Cookies are set with `Secure` flag in production (automatic)
- Cookies use `SameSite=Lax` (default)
- Domain matches your site

## 4. Test the Session Endpoint

You can test if sessions are working by visiting:
```
https://your-site.netlify.app/api/auth/session
```

If you're logged in, you should see your user data. If you see `{}`, the session isn't being created.

## 5. Check Browser Console

Open browser DevTools → Console and check for:
- Cookie errors
- CORS errors
- Network errors when logging in

## 6. Verify Login Flow

1. Go to `/auth/login`
2. Enter credentials
3. Check Network tab in DevTools
4. Look for the `/api/auth/callback/credentials` request
5. Check if it returns a `Set-Cookie` header
6. Check if subsequent requests include the cookie

## 7. Common Issues and Fixes

### Issue: "NO TOKEN" in middleware logs

**Possible causes:**
- `NEXTAUTH_SECRET` not set or incorrect
- `NEXTAUTH_URL` doesn't match production URL
- Cookies blocked by browser
- Domain mismatch

**Fix:**
1. Verify `NEXTAUTH_SECRET` is set in Netlify
2. Verify `NEXTAUTH_URL` matches exactly: `https://your-site.netlify.app`
3. Clear browser cookies and try again
4. Try in incognito/private mode

### Issue: Session works locally but not in production

**Possible causes:**
- Different `NEXTAUTH_SECRET` between local and production
- `NEXTAUTH_URL` not set in production
- HTTPS/secure cookie issues

**Fix:**
1. Ensure `NEXTAUTH_SECRET` is the same (or different is fine, but must be set)
2. Set `NEXTAUTH_URL` in Netlify environment variables
3. Clear cookies and try again

### Issue: Redirect loop

**Possible causes:**
- Middleware checking wrong paths
- Callback URL issues

**Fix:**
- Check middleware matcher configuration
- Verify protected paths are correct

## 8. Debug Steps

1. **Check Netlify Function Logs:**
   - Go to Netlify Dashboard → Functions
   - Look for errors in `/api/auth/*` functions

2. **Add Debug Logging:**
   - Check middleware logs (already enabled)
   - Check if token is found

3. **Test Session Endpoint:**
   ```bash
   curl https://your-site.netlify.app/api/auth/session \
     -H "Cookie: next-auth.session-token=YOUR_TOKEN"
   ```

## 9. Quick Fix Checklist

- [ ] `NEXTAUTH_SECRET` is set in Netlify (generate new one if unsure)
- [ ] `NEXTAUTH_URL` is set to `https://your-site.netlify.app` (no trailing slash)
- [ ] Both variables are set for "Production" environment
- [ ] Cleared browser cookies
- [ ] Tried in incognito mode
- [ ] Checked browser console for errors
- [ ] Verified login API endpoint works (`/api/auth/callback/credentials`)

## 10. Regenerate NEXTAUTH_SECRET

If you're unsure about your secret:

```bash
# Generate a new secret
openssl rand -base64 32

# Update in Netlify Dashboard → Environment Variables
# Then users will need to log in again
```

## Still Not Working?

1. Check Netlify build logs for any errors
2. Check Netlify function logs for auth errors
3. Verify the database has users (check Neon dashboard)
4. Try creating a new user account
5. Check if the issue is specific to certain browsers

