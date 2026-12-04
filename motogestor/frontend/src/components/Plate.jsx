export default function Plate({ value }) {
  return value
    ? <span className="plate">{value}</span>
    : <span className="plate blank">sem placa</span>
}
