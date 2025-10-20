const Role = {
  user: "user",
  admin: "admin",
  owner: "owner",
};
const StatusOrder = {
  padding: "padding",
  success: "success",
  cancel: "cancel",
}
const EMessage = {
  // EMessage = Error Message
  Server: "Error Server Internal",
  BadRequest: "Bad Request",

  UploadImageError: "Upload Image Error",
  NotFound: "Not Found",
  Already: "Already",
  NotMatch: "Not macth password",
  Unauthorized: "Unauthorized",
  InvaildUnauthorized: "Invaild Unauthorized",
  PleaseInput: "Please Input: ",
  InsertError: "Error Insert",
  UpdateError: "Error Update",
  DeleteError: "Error Delete",
  Used: "Used in other table"
};
const SMessage = {
  // SMessage = Success Message
  Search: "Search Success",
  SelectOne: "Select One Success",
  SelectAll: "Select All Success",
  SelectBy: "Select By Success",
  Login: "Login Success",
  Register: "Register Success",
  Insert: "Insert Success",
  Update: "Update Success",
  Delete: "Delete Success",
};
module.exports = {
  Role,
  StatusOrder,
  EMessage,
  SMessage
};