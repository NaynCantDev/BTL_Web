# Quy trình làm việc với GitHub của nhóm

Tài liệu tóm tắt quy trình nhóm đã áp dụng từ đầu dự án (03/12/2026) đến khi hoàn thành. Quy trình dựa trên mô hình **GitHub Flow**: nhánh `main` luôn chạy được, mọi thay đổi đi qua nhánh riêng và Pull Request (PR), Lead kiểm tra rồi mới merge.

## 1. Sơ đồ tổng quát

```
main ──●───────────●─────────────●──────  (luôn chạy được, tự deploy khi có merge)
        \         / \           /
         ●──●──●─●   ●──●──●───●          feature/..., fix/..., docs/..., style/...
         │        │           │
      tạo nhánh  PR + review  merge commit
```

Một vòng làm việc gồm 6 bước:

| Bước | Ai làm | Việc |
|------|--------|------|
| 1 | Thành viên | Cập nhật `main`, tạo nhánh mới từ `main` |
| 2 | Thành viên | Code, commit nhỏ theo quy ước |
| 3 | Thành viên | Ghép `origin/main` vào nhánh, tự xử lý xung đột, push |
| 4 | Thành viên | Mở PR vào `main`, mô tả việc đã làm và cách kiểm tra |
| 5 | Lead | Review: đọc code, chạy thử, Approve hoặc Request changes |
| 6 | Lead | Merge bằng merge commit; Render và Vercel tự deploy |

## 2. Cài đặt một lần

```bash
git config --global user.name "Ten Cua Ban"
git config --global user.email "email-dang-ky-github@example.com"   # phải trùng email tài khoản GitHub
git clone https://github.com/NaynCantDev/BTL_Web.git
```

Email sai thì commit không được tính cho tài khoản của bạn trên GitHub (điểm cá nhân tính theo lịch sử commit).

## 3. Đặt tên nhánh

| Tiền tố | Dùng cho | Ví dụ trong dự án |
|---------|----------|-------------------|
| `feature/` | Chức năng mới | `feature/search`, `feature/meal-plan`, `feature/review` |
| `fix/` | Sửa lỗi | `fix/seed-reviews` |
| `style/` | Giao diện, CSS | `style/responsive-ui`, `style/ui-mockup` |
| `docs/` | Tài liệu | `docs/giai-thich-nguoi4`, `docs/readme-search` |
| `chore/` | Cấu hình, deploy | `chore/vercel-spa-rewrite` |

Một nhánh chỉ làm một việc. Việc lớn thì chia nhỏ, ví dụ Người 4 tách `feature/recipe-crud-server` và `feature/recipe-crud-ui` thành hai PR.

## 4. Vòng làm việc hằng ngày

```bash
git checkout main
git pull origin main                    # 1. lấy main mới nhất
git checkout -b feature/ten-viec        # 2. tạo nhánh

git status                              # 3. luôn xem trước khi add
git add <file-cu-the>
git commit -m "feat(search): lọc công thức theo độ khó"

git fetch origin
git merge origin/main                   # 4. ghép main mới vào nhánh mình
git push -u origin feature/ten-viec     # 5. đẩy lên (lần sau chỉ cần git push)
```

## 5. Quy ước commit

Cú pháp: `<loại>(<phạm vi>): <mô tả ngắn>` (theo chuẩn Conventional Commits).

| Loại | Khi nào |
|------|---------|
| `feat` | Thêm chức năng |
| `fix` | Sửa lỗi |
| `style` | Giao diện, CSS |
| `refactor` | Sửa code, không đổi chức năng |
| `docs` | Tài liệu |
| `chore` | Cấu hình, thư viện, seed, merge |

Mỗi commit một thay đổi có ý nghĩa. Tránh dồn nhiều ngày thành một commit "update code".

## 6. Pull Request và review

**Người mở PR**
- Base là `main`, tiêu đề ghi rõ người và việc, ví dụ `[Người 2] Tìm kiếm, bộ lọc và quản lý loại món`.
- Mô tả gồm: đã làm gì, cách kiểm tra, ảnh chụp (PC và điện thoại 375px), phần chưa làm.
- Vercel tự tạo bản xem trước (preview) cho mỗi PR, dùng để kiểm tra giao diện trước khi merge.

**Lead review theo 3 lớp**
1. Đọc code trên tab *Files changed*: đúng phạm vi, đúng quy ước, không lộ dữ liệu.
2. Ghép thử với `main` ở máy, build client.
3. Chạy server trên **database tạm** (không đụng database của web), gọi API kiểm tra các trường hợp chính và trường hợp lỗi.

Kết quả là **Approve** hoặc **Request changes** kèm hướng sửa cụ thể.

**Sửa theo góp ý:** commit tiếp trên **cùng nhánh** rồi `git push`, PR tự cập nhật. Không mở PR mới.

Ví dụ trong dự án:
- PR #7 (thực đơn tuần): review phát hiện lỗi khi chủ món sửa công thức thì thực đơn của người khác không lưu được; Người 5 sửa trên cùng nhánh, kiểm tra lại đạt rồi mới merge.
- PR #11 (giao diện): lần đầu thiếu nội dung file CSS; Người 4 bổ sung, kiểm tra lại trên PC và 375px rồi merge.

## 7. Merge

- Chỉ dùng **Create a merge commit**. Không dùng *Squash* hay *Rebase*, để giữ nguyên từng commit của từng người trong lịch sử.
- Merge xong, Render (server) và Vercel (client) tự deploy bản mới từ `main`.
- Sau merge, mọi người cập nhật máy mình: `git checkout main && git pull origin main`.

## 8. Xử lý xung đột (conflict)

Xung đột xảy ra khi nhánh của bạn và `main` cùng sửa một chỗ. Xử lý ở máy mình, không xử lý trên GitHub:

```bash
git checkout feature/ten-viec
git fetch origin
git merge origin/main          # báo CONFLICT
# mở file, chọn giữ phần đúng, xóa hết các dòng <<<<<<<  =======  >>>>>>>
# chạy thử lại app
git add <file-da-sua>
git commit
git push
```

Ví dụ trong dự án: PR #12 xung đột ở `recipeController.js` vì `main` đã có code của Người 3, 4. Người 2 ghép `origin/main`, giữ nguyên code của Người 3, 4, chỉ thêm phần tìm kiếm, push lại thì PR hết xung đột.

Không chắc phần nào đúng thì hỏi người viết đoạn code kia trước khi xóa.

## 9. Điều cấm

- Push thẳng lên `main`, hoặc `git push --force` lên `main`.
- Commit `node_modules/`, file `.env`, ảnh trong `server/uploads/`.
- `git add .` khi chưa xem `git status`.
- Sửa file dùng chung (`index.css`, `seed.js`, model) mà không báo nhóm. Cần sửa thì làm PR riêng, nhỏ.
- Đưa mật khẩu MongoDB Atlas, `JWT_SECRET` lên GitHub. Lỡ đưa lên thì báo Lead đổi mật khẩu ngay.
- Chạy `npm run seed` với database của web: script xóa sạch dữ liệu. Chỉ Lead chạy khi cả nhóm đồng ý.

## 10. Tài liệu tham khảo

| Tài liệu | Nội dung |
|----------|----------|
| [GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow) | Mô hình nhánh + PR nhóm đang dùng (đọc 5 phút) |
| [About pull requests](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests) | PR là gì, cách mở và cập nhật |
| [About pull request reviews](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews) | Approve, Request changes, bình luận từng dòng |
| [Resolving a merge conflict using the command line](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/addressing-merge-conflicts/resolving-a-merge-conflict-using-the-command-line) | Xử lý xung đột bằng lệnh |
| [About merge methods on GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github) | Vì sao merge commit giữ được lịch sử từng người |
| [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) | Chuẩn đặt tên commit `feat`, `fix`, ... |
| [Pro Git, chương 3: Phân nhánh](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging) | Nhánh và merge hoạt động thế nào |
| [Learn Git Branching](https://learngitbranching.js.org/?locale=vi) | Bài tập tương tác, có tiếng Việt |
