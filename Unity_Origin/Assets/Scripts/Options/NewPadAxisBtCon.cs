using UnityEngine;
using UnityEngine.UI;

public class NewPadAxisBtCon : AxisList
{
    private Font ogFont;
    private Font userFont;
    private Text txt;
    public Button[] allBt;
    public Toggle[] allTg;
    public OpSoundManager sm;

    private Color gray = new Color(124 / 255f, 124 / 255f, 124 / 255f);
    private Color white = new Color(252 / 255f, 252 / 255f, 252 / 255f);

    private void Start()
    {
        ogFont = Resources.Load<Font>("Fonts/BarcadeBrawlRegular-plYD");

        txt = transform.GetChild(0).GetComponent<Text>();
        DefaultTxt();
        CngTxt();

        Setting.set.DefaultTxt += DefaultTxt;
        Setting.set.CngTxt += CngTxt;

        enabled = false;
    }

    private void OnGUI()
    {
        if (enabled)
        {
            foreach (string Axis in JoystickAxis)
            {
                if (Input.GetAxis(Axis) == 1f || Input.GetAxis(Axis) == -1f)
                {
                    enabled = false;

                    if (Setting.set.AlreadyAxis(Axis))
                        Setting.set.OverlapAxis(Axis, Setting.set.axis[Setting.set.GetAxisIndexName(name)].padAxis);

                    Setting.set.axis[Setting.set.GetAxisIndexName(name)].padAxis = Axis;
                    Setting.set.SaveAxisSetting();

                    SetTxt();
                    SetButton(true, white);
                    sm.PlayClk();
                    break;
                }
            }
        }
    }

    private void SetButton(bool b, Color col)
    {
        allBt[0].interactable = b;
        int i;
        for (i = 1; i < allBt.Length; ++i)
        {
            allBt[i].interactable = b;
            allBt[i].transform.GetChild(0).GetComponent<Text>().color = col;
        }
        for (i = 0; i < allTg.Length; ++i)
        {
            allTg[i].interactable = b;
            allTg[i].transform.GetChild(1).GetComponent<Text>().color = col;
        }
    }

    public void CngAxis()
    {
        SetButton(false, gray);

        if (Setting.set.um.lang != "en")
            txt.font = userFont;

        txt.text = Setting.set.FindTxt("press");
        enabled = true;
    }

    private void DefaultTxt()
    {
        txt.text = Setting.set.axis[Setting.set.GetAxisIndexName(name)].padAxis;
    }

    private void CngTxt()
    {
        if (Setting.set.um.lang != "en")
            userFont = Resources.Load<Font>("Fonts/" + Setting.set.lang[Setting.set.GetLangIndexName()].font);
    }

    private void SetTxt()
    {
        if (Setting.set.um.lang != "en")
            txt.font = ogFont;

        DefaultTxt();

        allBt[1].transform.GetChild(0).GetComponent<Text>().text = Setting.set.axis[Setting.set.GetAxisIndexName(allBt[1].name)].padAxis;
    }

    public void PlayCursor()
    {
        if (allBt[0].interactable)
            sm.PlayCursor();
    }
}
