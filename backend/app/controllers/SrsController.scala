package controllers

import javax.inject._
import play.api.mvc._
import play.api.libs.json.Json
import store.MemoryStore
import models._
import models.Domain._

@Singleton
class SrsController @Inject() (cc: ControllerComponents, store: MemoryStore) extends AbstractController(cc) {
  def review = Action(parse.json) { req =>
    req.body.validate[ReviewReq].fold(
      _ => BadRequest,
      r => Ok(Json.toJson(store.review(r.conceptId, r.grade, System.currentTimeMillis()))),
    )
  }
}
