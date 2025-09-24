const SendCreate = (res, message, data) => {
    res.status(201).json({ success: true, message, data }) // 201 Create Status code
}
const SendSuccess = (res, message, data) => {
    res.status(200).json({ success: true, message, data }); // 200 OK Status Code
}
const SendAlready = (res, message, data) => {
    res.status(208).json({ success: false, message, data }); // 208 Already Status Code
}
const SendError400 = (res, message, error) => {
    res.status(400).json({ success: false, message, error }); // 400 Bad Request Status Code
}
const SendError401 = (res, message, error) => {
    res.status(401).json({ success: false, message, error }); // 401 unauthorized Status Code
}
const SendError404 = (res, message, error) => {
    res.status(404).json({ success: false, message, error }); // 400 Not Found Status Code
}
const SendError500 = (res, message, error) => {
    res.status(500).json({ success: false, message, error }); // 500 Server Error Internal Status Code
}
module.exports = {
    SendCreate, SendSuccess, SendAlready, SendError400, SendError401, SendError404, SendError500

}